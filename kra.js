describe('#kra', () => {
	// Drawings of Krita and OpenRaster, made by test_signals/tools/gen_ora_samples.py.
	// The filter hands over the merged picture that they hold, for libpng_1.
	//
	// The references were captured from this pipeline; they are, pixel for pixel, the
	// picture that the script put in the files (KRA/testcard.png).
	['kra', 'ora'].forEach((ext) => {
		it('should show the merged picture of a .' + ext + ' file with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"kra_1;libpng_1",
				TS + "KRA/testcard." + ext,
				TS + "out/kra/testcard.png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
