describe('#libcineform', () => {
	// CineForm (GoPro CFHD, SMPTE ST 2073 / VC-5) is a wavelet intra codec
	// carried in QuickTime and AVI. Like libhap and libutvideo it is a chain
	// link: isobmff_1 (.mov) or avidmx_1 (.avi) parses the file and, for a
	// codec it does not know, emits a pid whose codec id is the 4CC itself
	// (CFHD) with the picture size; libcineform_1 declares that as input and
	// outputs RGB24 through GoPro's CineForm SDK.
	//
	// The graph has five filters: UVideo.ts hardcodes "out.mp4" and
	// ["c=avc"], so x264 (libx264_1) and the mp4 muxer (isobmff_1) close the
	// chain, with rgbyuv_1 in between because x264 takes planar YUV (see
	// libhap.js and mjpeg.js). Without rgbyuv_1 the graph still resolves and
	// mp4mx writes raw RGB as uncv, so the check wants an avc1/avcC sample
	// entry, no uncv, every sample, and a size far below raw RGB.
	//
	// SOLVER (the full solver): isobmff needs GPAC symbols the minimal
	// solver does not export (see libalac.js).
	//
	// Signals (test_signals/tools/gen_cfhd_samples.sh): GoPro's own samples
	// from the SDK repository, 1920x1080, 24 frames, YUV 4:2:2 and RGB 4:4:4,
	// in AVI; and three 320x180 files of 50 frames written by ffmpeg's
	// CineForm encoder in QuickTime, YUV 4:2:2 10-bit, RGB 4:4:4 12-bit,
	// RGBA 4:4:4:4 12-bit.
	//
	// What was checked (test_signals/tools/check_cfhd_samples.py):
	//  - the SDK built for wasm (cineform.patch: thread pools run on the
	//    caller's thread, SSE2 on emscripten's emulation) gives the same
	//    bytes as a native build of the stock SDK limited to one thread, on
	//    all five signals;
	//  - against ffmpeg's decoder, before any colour conversion: at most 3
	//    steps of 1023 on 4:2:2 and 4 of 4095 on 4:4:4, the SDK about 0.3 of
	//    a step higher on average - ffmpeg's final rounding, not the SDK's:
	//    on the ffmpeg-made RGB file the SDK is the closer of the two to the
	//    source picture;
	//  - 4:2:2 to RGB: the SDK's conversion is BT.709, video range, chroma
	//    repeated, within 2.3 levels of 255 of an independent conversion of
	//    ffmpeg's decode.
	// Then through this chain in the browser, on all five: the mp4 decodes to
	// the very pictures that the native decode gives once passed through
	// rgbyuv's arithmetic and ffmpeg's libx264 with the player's settings
	// (veryfast, zerolatency, ABR 1000 kb/s, no B-frames, one thread) -
	// identical, so nothing but x264 stands between the two. x264's own loss
	// is 52-57 dB at 320x180 and under 30 dB on the 1080p samples, which is
	// what 1 Mb/s gives at that size.
	const cases = [
		['GoPro sample, YUV 4:2:2, 1080p (AVI)', 'avidmx_1', 'CFHDsample422.avi', 24],
		['GoPro sample, RGB 4:4:4, 1080p (AVI)', 'avidmx_1', 'CFHDsample444.avi', 24],
		['YUV 4:2:2 10-bit (QuickTime)', 'isobmff_1', 'testcard_422.mov', 50],
		['RGB 4:4:4 12-bit (QuickTime)', 'isobmff_1', 'testcard_rgb.mov', 50],
		['RGBA 4:4:4:4 12-bit (QuickTime)', 'isobmff_1', 'testcard_rgba.mov', 50],
	];

	function sampleCount(bytes) {
		// 'stsz': version/flags (4), sample_size (4), sample_count (4)
		for (let i = 0; i + 15 < bytes.length; i++) {
			if (bytes[i] === 0x73 && bytes[i + 1] === 0x74 && bytes[i + 2] === 0x73 && bytes[i + 3] === 0x7a) {
				const o = i + 12;
				return ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
			}
		}
		return -1;
	}

	cases.forEach(([label, demux, file, frames]) => {
		it('should decode CineForm ' + label + ' to H.264 in mp4 with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "CINEFORM/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", demux + ";libcineform_1;rgbyuv_1;isobmff_1;libx264_1");
			el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
			el.setAttribute("test", "");
			document.body.appendChild(el);

			el.decodingPromise
				.then(src => fetch(src))
				.then(resp => resp.arrayBuffer())
				.then(buf => {
					const bytes = new Uint8Array(buf);
					if (el.parentNode) el.parentNode.removeChild(el);
					const text = new TextDecoder('latin1').decode(bytes);
					if (!hasHandlerType(bytes, 'vide')) {
						done(new Error("Regression: no video track (hdlr 'vide') found in the output mp4"));
						return;
					}
					if (text.indexOf('uncv') !== -1 || text.indexOf('avc1') === -1 || text.indexOf('avcC') === -1) {
						done(new Error("Regression: video track is not H.264 (uncv=" + (text.indexOf('uncv') !== -1) +
							" avc1=" + (text.indexOf('avc1') !== -1) + ") - x264 was left out of the graph"));
						return;
					}
					const n = sampleCount(bytes);
					if (n !== frames) {
						done(new Error("Regression: " + n + " samples in the output, " + frames + " expected"));
						return;
					}
					// raw RGB would be 8.6 MB (320x180x50) or 149 MB (1080p x24)
					if (buf.byteLength > 4000000) {
						done(new Error("Regression: output is " + buf.byteLength + " bytes, not compressed"));
						return;
					}
					done();
				})
				.catch(err => {
					if (el.parentNode) el.parentNode.removeChild(el);
					done(err);
				});
		}).timeout(240000);
	});
});
