describe('#libjxr', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs even when the decoded image is identical
	// (see create_pixel_test in test.js).
	//
	// Where the reference comes from: JXR/testcard.jxr is a *lossless* JPEG XR
	// encoding (JxrEncApp -q 1) of the 256x256 centre crop of Freedom.png, so
	// the decoder's output can be checked against the encoder's input rather
	// than against itself. It was: decoding this file through the pipeline and
	// comparing to that crop gave 0 differing bytes out of 196608. The
	// reference below is that pipeline output, saved as the chain
	// produced it.
	//
	// The lossy companion (testcard_lossy_q06.jxr) is deliberately not tested
	// against a fixed reference: it decodes correctly (max deviation 21, mean
	// 2.34 against the same source) but that is a quality figure, not an
	// identity, and it exercises the same code path as the lossless file.
	it('should decode testcard.jxr to rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"libjxr_1",
			TS + "JXR/testcard.jxr",
			TS + "out/libjxr/testcard.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// testcard.jxr above is 24bppBGR. The same picture, re-encoded losslessly
	// in two other pixel formats, must give the same reference:
	// - testcard_rgb.jxr, 24bppRGB (JxrEncApp -c 9): libjxr 1.0.2 swapped red
	//   and blue on it, by asking jxrlib's converter for RGB with the ".bmp"
	//   extension, which turns the target into BGR;
	// - testcard_rgb48.jxr, 48bppRGB (-c 10, each value times 257): 1.0.2
	//   refused it, and 1.0.3 brings it back to 8 bits with rounding.
	it('should decode testcard_rgb.jxr (24bppRGB) to the same rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"libjxr_1",
			TS + "JXR/testcard_rgb.jxr",
			TS + "out/libjxr/testcard.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode testcard_rgb48.jxr (48bppRGB) to the same rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"libjxr_1",
			TS + "JXR/testcard_rgb48.jxr",
			TS + "out/libjxr/testcard.png",
			done,
			"rgb"
		);
	}).timeout(60000);
});
