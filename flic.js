describe('#flic', () => {
	// Autodesk Animator files. The signals come from
	// test_signals/tools/gen_flic_samples.py: no free encoder exists, so they
	// are written by a small one of our own.
	//
	// Structural tests, see create_structural_video_test in test.js. The format
	// is exact, so the decoder was compared with ffmpeg picture by picture and
	// with the encoder's own pictures, with
	// test_signals/tools/check_flic_samples.py: all identical, on these files
	// and on the variants that gen_flic_samples.py makes (odd sizes, 24 bits,
	// uncompressed pictures, durations of their own).
	const modules = "flic_1;rgbyuv_1;isobmff_1;libx264_1";

	function test(name, signal) {
		it('should decode ' + name + ' with worker', (done) => {
			create_structural_video_test(SOLVER, modules, TS + "FLIC/" + signal, done, ['vide']);
		}).timeout(60000);
	}

	test('FLI', "testcard.fli");
	test('FLC, with a palette that changes and tall pixels', "testcard.flc");
	test('FLX in 15 bits', "testcard.flx");
	test('FLC in 16 bits', "testcard_16bit.flc");
});
