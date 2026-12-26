describe('#libicns', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs even when the decoded image is identical
	// (see create_pixel_test in test.js).
	it('should decode test1.icns to rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libicns_1",
			TS + "ICNS/test1.icns",
			TS + "out/libicns/test1.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// The three icons below were made with Apple's iconutil from ffmpeg's
	// testsrc2 picture (the JPEG 2000 one with sips). The decoded pixels were
	// compared with the pictures given to iconutil: no difference.
	// libicns hands the PNG and JPEG 2000 icons over to the filter that
	// decodes them; the ic05 one (ARGB, run-length coded) it reads itself.
	[["testcard_png", "libicns_1;libpng_1", "a PNG icon of 512x512"],
	 ["testcard_jp2", "libicns_1;openjpeg_1", "a JPEG 2000 icon of 256x256"],
	 ["testcard_argb", "libicns_1", "a run-length coded ARGB icon of 32x32"]].forEach(([name, filters, what]) => {
		it('should decode ' + what, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				filters,
				TS + "ICNS/" + name + ".icns",
				TS + "out/libicns/" + name + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
