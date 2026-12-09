describe('#libjpegxs', () => {
	// JPEG XS (ISO/IEC 21122) through Intel's SVT-JPEG-XS. The library's own
	// API runs its decoding stages on worker threads, which never start in a
	// side module; svt-jpeg-xs.patch adds a synchronous decoder that calls the
	// same stages in order on the caller's thread (side modules have no threads).
	//
	// Two ways in, one filter (jxsdec):
	//  - a .jxs raw codestream, decoded as a still picture (image path);
	//  - an MP4 with the 'jxsm' sample entry (ISO/IEC 21122-3): isobmff_1
	//    emits a pid whose codec id is that 4CC, with the picture size, and
	//    libjpegxs_1 is a link of the chain. UVideo.ts hardcodes "out.mp4"
	//    and ["c=avc"], so rgbyuv_1 and x264 (libx264_1) close it, as in
	//    libcineform.js; the check wants an avc1/avcC entry, no uncv, all 50
	//    samples and a size far below raw RGB. SOLVER (the full solver):
	//    isobmff needs GPAC symbols the minimal solver does not export.
	//
	// Signals (test_signals/tools/gen_jxs_samples.sh), all from SVT's own
	// encoder: 320x180 testsrc2, 50 frames, in YUV 4:2:2 10-bit (3 bpp),
	// YUV 4:2:0 8-bit (2 bpp), YUV 4:4:4 12-bit lossless, RGB 8-bit through
	// the reversible colour transform (4 bpp); Freedom.png (700x320) lossless
	// through the colour transform and in YUV 4:2:2 10-bit at 2 bpp. Y'CbCr is
	// BT.709 video range, which the filter assumes (the codestream does not
	// say).
	//
	// What was checked (test_signals/tools/check_jxs_samples.py) - there is no
	// JPEG XS decoder at hand that is not SVT itself (ffmpeg's wraps it):
	//  - the synchronous path, built for wasm (C only) and natively, gives the
	//    same planes as the stock threaded decoder (SvtJpegxsDecApp, NEON,
	//    default threads and --lp 4) on all six signals;
	//  - independently of any decoder, the lossless streams give back their
	//    source exactly - hence the first test below takes Freedom.png
	//    itself as reference;
	//  - RGB24 is within 0.5 of 255 of a floating-point BT.709 conversion of
	//    the planes; the lossy still's reference is this pipeline's output,
	//    identical to the native decode;
	//  - through the video chain in the browser, the mp4 decodes to the very
	//    pictures that the native decode gives once passed through rgbyuv's
	//    arithmetic and ffmpeg's libx264 with the player's settings.
	it('should decode the lossless JPEG XS still back to Freedom.png with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"libjpegxs_1",
			TS + "JXS/Freedom_rct_lossless.jxs",
			TS + "Freedom.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	it('should decode a YUV 4:2:2 10-bit JPEG XS still to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"libjpegxs_1",
			TS + "JXS/Freedom_422_10bit.jxs",
			TS + "out/libjpegxs/Freedom_422_10bit.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	const cases = [
		['YUV 4:2:2 10-bit', 'testcard_422_10bit.mp4'],
		['YUV 4:2:0 8-bit', 'testcard_420_8bit.mp4'],
		['YUV 4:4:4 12-bit lossless', 'testcard_444_12bit_lossless.mp4'],
		['RGB 8-bit, reversible colour transform', 'testcard_rgb_rct.mp4'],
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

	cases.forEach(([label, file]) => {
		it('should decode JPEG XS ' + label + ' (MP4) to H.264 in mp4 with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "JXS/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "isobmff_1;libjpegxs_1;rgbyuv_1;isobmff_1;libx264_1");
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
					// raw RGB would be 8.6 MB; ~260 KB here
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
