describe('#prores', () => {
	// Apple ProRes 422 and 4444 in QuickTime files. The signals come from
	// test_signals/tools/gen_prores_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. The
	// decoder was written from SMPTE RDD 36 and checked with
	// test_signals/tools/check_prores_samples.py, on these files and on the 26
	// variants that gen_prores_samples.sh makes (the six profiles, odd sizes,
	// both field orders, small slices, files from Apple's own encoder):
	//  - its transform passes the accuracy test of annex A;
	//  - no sample differs from ffmpeg's by more than one unit of 10 or 12 bits;
	//  - nor from those of Apple's decoder, but for a few rows explained there.
	const modules = "isobmff_1;prores_1;mp4mx_1;libx264_1";

	function test(name, with_modules, signal, tracks, pictures) {
		it('should decode ' + name + ' with worker', (done) => {
			create_structural_video_test(SOLVER, with_modules, TS + "PRORES/" + signal, done, tracks, pictures);
		}).timeout(60000);
	}

	test('ProRes 422 with PCM sound', modules + ";libopusenc_1", "testcard_422.mov", ['vide', 'soun'], 25);
	test('ProRes 422 Proxy, interlaced', modules, "testcard_proxy.mov", ['vide'], 50);
	test('ProRes 4444 with an alpha channel', modules, "testcard_4444.mov", ['vide'], 12);
});
