describe('#libexr', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The filter shows an EXR as a viewer does at exposure 0: the display
	// window, linear values clamped to [0, 1] (NaN as 0), sRGB curve, 8 bits.
	//
	// Where the signals come from:
	// - EXR/testcard_*.exr are written by test_signals/tools/gen_exr_samples.sh
	//   with OpenEXR 3.5.5 from Freedom.png: one file per compression, plus a
	//   tiled file with mipmaps, 32-bit floats with alpha, a "beauty" layer, a
	//   shifted data window and luminance only. The picture is linear light
	//   with values over 1.0 and below 0.
	// - EXR/openexr-images/ are OpenEXR's own test images (BSD-3-Clause, see
	//   the README there): every half value, NaN and infinities, display and
	//   data windows that only partly overlap or not at all, two photographs.
	//
	// What was checked (test_signals/tools/check_exr_samples.py): the decoded
	// linear values are identical to ffmpeg's EXR decoder, which shares no
	// code with OpenEXR, on every file ffmpeg reads - except DWAA/DWAB, where
	// the two lossy decoders differ (max 0.125) and are equally close to the
	// source, and where the values are those of OpenEXR 3.3.2's C++ library.
	// Lossless compressions, the tiled file and the layer give exactly the
	// uncompressed file's values. ffmpeg ignores the origin of the display
	// window (t05, t09, t13); there the output is the shared data window
	// placed as OpenEXR's README for these files describes. The 8-bit values
	// follow IEC 61966-2-1 exactly. The references below are the pipeline's
	// output, identical pixel for pixel to the filter's decoding code built
	// natively. HTJ2K and luminance/chroma (Y, RY, BY) files are refused with a
	// message, and are not tested.
	const signals = [
		"testcard_none", "testcard_rle", "testcard_zips", "testcard_zip", "testcard_piz",
		"testcard_pxr24", "testcard_b44", "testcard_b44a", "testcard_dwaa", "testcard_dwab",
		"testcard_zstd", "testcard_tiled_mipmap", "testcard_float_rgba", "testcard_layer",
		"testcard_datawindow", "testcard_luminance",
	];
	const official = [
		"AllHalfValues", "BrightRingsNanInf", "GammaChart", "WideFloatRange",
		"t05", "t09", "t13", "Garden", "Desk",
	];
	for (const [dir, names] of [["EXR/", signals], ["EXR/openexr-images/", official]]) {
		for (const name of names) {
			it('should decode ' + name + '.exr to rgb with worker', (done) => {
				create_pixel_test(
					'img',
					'universal-img_1',
					"mm_solver_minimal_1.0.1",
					"libexr_1",
					TS + dir + name + ".exr",
					TS + "out/libexr/" + name + ".png",
					done,
					"rgb"
				);
			}).timeout(60000);
		}
	}
});
