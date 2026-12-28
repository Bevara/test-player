describe('#apv', () => {
	// APV (Advanced Professional Video, RFC 9924) in MP4, QuickTime and raw files.
	// The signals come from test_signals/tools/gen_apv_samples.sh, but for qp_F.apv,
	// a conformance stream of OpenAPV.
	//
	// Structural tests, see create_structural_video_test in test.js. The samples of
	// the decoder were compared with those of ffmpeg on nine of the conformance
	// streams and on two of ours (December 2026): the same, bit for bit.
	const modules = "apv_1;mp4mx_1;libx264_1";

	function test(name, with_modules, signal, tracks, pictures) {
		it('should decode ' + name + ' with worker', (done) => {
			create_structural_video_test(SOLVER, with_modules, TS + "APV/" + signal, done, tracks, pictures);
		}).timeout(60000);
	}

	test('APV 4:2:2, 10 bits, with AAC sound', "isobmff_1;" + modules, "apv_422_10.mp4", ['vide', 'soun'], 25);
	test('APV 4:4:4 with an alpha channel, in QuickTime', "isobmff_1;" + modules, "apv_4444_10.mov", ['vide'], 12);
	test('raw APV 4:2:2, 12 bits', modules, "apv_422_12.apv", ['vide'], 12);
	test('raw APV in greys, its size not of whole macroblocks', modules, "apv_400_10.apv", ['vide'], 12);
	test('raw APV with the largest steps', modules, "qp_F.apv", ['vide'], 2);
});
