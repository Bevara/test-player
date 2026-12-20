describe('#libcharls', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs even when the decoded image is identical
	// (see create_pixel_test in test.js).
	//
	// SOLVER (the full solver) and not mm_solver_minimal_1.0.1: CharLS is C++ and needs a handful of
	// libc++ symbols (std::system_error, operator new(nothrow), ...) that only
	// the full solver exports.
	it('should decode banny_hp0.jls to rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER,
			"libcharls_1",
			TS + "JLS/banny_hp0.jls",
			TS + "out/libcharls/banny_hp0.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// A grey picture leaves as RGB since 1.0.10, the grey replicated: it used
	// to leave as 8-bit greyscale, which has no path to writegen, and the file
	// did not display. The reference is the pipeline's output, identical to
	// ffmpeg's jpegls decoder.
	it('should decode tulips_gray_8bit.jls (grey) to rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER,
			"libcharls_1",
			TS + "JLS/tulips_gray_8bit.jls",
			TS + "out/libcharls/tulips_gray_8bit.png",
			done,
			"rgb"
		);
	}).timeout(60000);
});
