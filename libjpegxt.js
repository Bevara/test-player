describe('#libjpegxt', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The signals come from test_signals/tools/gen_jxt_samples.py, which
	// encodes Freedom.png (256x256 centre crop) and HDR/desk.hdr (halved) with
	// the command-line tool of libjpeg-xt, and with ffmpeg for the lossless
	// JPEG process, which that tool cannot write. The references are the
	// pipeline's output (decode.mjs, mm_solver_minimal_1.0.1); mm_solver_1.0.10
	// gives the same pixels.
	//
	// What was checked against a second implementation, on the decoded
	// samples before they are brought to 8-bit RGB:
	// - identical to the library's own tool on all ten files, the HDR ones
	//   included (float for float);
	// - testcard_lossless_dct and testcard_16bit give their source back
	//   exactly, at 8 and 16 bits;
	// - testcard_lossless is identical to ffmpeg's decoding;
	// - testcard_12bit is within 3/4095 of djpeg (libjpeg-turbo, 12 bits);
	// - desk_profileC and desk_profileD are within a median relative error of
	//   6.3 % and 1.6 % of the HDR source (lossy layers);
	// - testcard_alpha on white is within 14/255 of the source and its
	//   opacity (mean 1.03).
	// HDR pictures are shown at exposure 0: linear values clamped to [0, 1],
	// then the sRGB curve, as simpleimg does for Radiance HDR.
	const cases = [
		['JXT/testcard_lossless_dct.jpg', 'testcard_lossless_dct', 'lossless, by an integer DCT (part 8)'],
		['JXT/testcard_16bit.jpg', 'testcard_16bit', '16 bits, a JPEG base and a residual (part 6)'],
		['JXT/testcard_alpha.jpg', 'testcard_alpha', 'with an opacity, on white (part 9)'],
		['JXT/desk_profileC.jpg', 'desk_profileC', 'HDR, profile C (part 7)'],
		['JXT/desk_profileD.jpg', 'desk_profileD', 'HDR, profile D (part 7)'],
		['JXT/testcard_profileC.jpg', 'testcard_profileC', 'HDR, profile C, the older signal'],
		['JXT/testcard_lossless_residual.jpg', 'testcard_lossless_residual', 'lossless, by a residual, the older signal'],
		['jpeg/testcard_12bit.jpg', 'testcard_12bit', 'the 12-bit JPEG process'],
		['jpeg/testcard_lossless.jpg', 'testcard_lossless', 'the lossless JPEG process'],
		['jpeg/testcard_hierarchical.jpg', 'testcard_hierarchical', 'the hierarchical JPEG process'],
	];
	cases.forEach(([signal, reference, what]) => {
		it('should decode ' + signal + ' (' + what + ') to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libjpegxt_1",
				TS + signal,
				TS + "out/libjpegxt/" + reference + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
