describe('#libhap', () => {
	// Hap is Vidvox's family of GPU-texture intra codecs, carried in
	// QuickTime. Like libutvideo it is a chain link: isobmff_1 reads the .mov
	// and, for a sample entry it does not know, emits a pid whose codec id is
	// the 4CC itself (Hap1, Hap5, HapY, HapM, HapA) with the picture size;
	// libhap_1 declares those as input and outputs RGB24.
	//
	// The graph has five filters: UVideo.ts hardcodes "out.mp4" and
	// ["c=avc"], so x264 (libx264_1) and the mp4 muxer (isobmff_1) close the
	// chain, and rgbyuv_1 sits between the decoder and x264, because x264
	// takes planar YUV and every decoder here outputs packed RGB (see
	// mjpeg.js). Without rgbyuv_1 the graph still resolves - mp4mx accepts
	// raw RGB and writes it uncompressed - so a 'vide' track alone proves
	// nothing: the check below also wants an avc1/avcC sample entry, no
	// uncv, all 50 samples, and a size far below the 8.6 MB of raw RGB.
	//
	// SOLVER (the full solver), not mm_solver_minimal_1.0.1: isobmff needs
	// about fifty GPAC symbols the minimal solver does not export (see
	// libalac.js).
	//
	// Where the signals come from: test_signals/tools/gen_hap_samples.sh,
	// 50 frames of 320x180 testsrc2 with an alpha ramp. Hap, Hap Alpha and
	// Hap Q are written by ffmpeg's Hap encoder (no second-stage compressor,
	// Snappy in 4 chunks, Snappy); Hap Q Alpha and Hap Alpha-only, which
	// ffmpeg reads but does not write, by tools/write_hap.c through the
	// reference Vidvox library's HapEncode.
	//
	// What was checked (test_signals/tools/check_hap_samples.py), on the
	// filter's decoding half (hap_decode.c) built natively:
	//  - Hap Alpha-only: identical to ffmpeg's decoder, every value;
	//  - Hap (DXT1): identical to an exact-rounding BC1 reference written in
	//    the script; ffmpeg differs by 1 on 2.2 % of the values, because it
	//    truncates the 1/3 - 2/3 interpolation where the format rounds;
	//  - Hap Alpha (DXT5): the same ffmpeg gap, max 1;
	//  - Hap Q, Hap Q Alpha (scaled YCoCg): max 2 from ffmpeg, all of it from
	//    that same interpolation rounding on Co and Cg (with ffmpeg's integer
	//    YCoCg formula in place of the specification's float one, the output
	//    does not change by a single value on these files).
	// Then through this chain in the browser: the mp4 against the native
	// decode passed through rgbyuv's exact arithmetic, 54-58 dB per plane,
	// which is x264's loss; Hap Alpha-only comes out lossless.
	const cases = [
		['Hap (DXT1)', 'hap'],
		['Hap Alpha (DXT5)', 'hap_alpha'],
		['Hap Q (scaled YCoCg DXT5)', 'hapq'],
		['Hap Q Alpha (YCoCg DXT5 + RGTC1)', 'hapq_alpha'],
		['Hap Alpha-only (RGTC1)', 'hap_a'],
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

	cases.forEach(([label, name]) => {
		it('should decode ' + label + ' to H.264 in mp4 with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "HAP/testcard_" + name + ".mov");
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "isobmff_1;libhap_1;rgbyuv_1;isobmff_1;libx264_1");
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
					if (n !== 50) {
						done(new Error("Regression: " + n + " samples in the output, 50 expected"));
						return;
					}
					// 50 frames of 320x180: ~225 KB at most here; raw RGB is 8.6 MB
					if (buf.byteLength > 1000000) {
						done(new Error("Regression: output is " + buf.byteLength + " bytes, not compressed"));
						return;
					}
					done();
				})
				.catch(err => {
					if (el.parentNode) el.parentNode.removeChild(el);
					done(err);
				});
		}).timeout(120000);
	});
});
