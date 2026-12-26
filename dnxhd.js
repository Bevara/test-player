describe('#dnxhd', () => {
	// Avid DNxHD and DNxHR (VC-3) in QuickTime and MXF files. The signals come
	// from test_signals/tools/gen_dnxhd_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. The samples
	// of the decoder were compared with those of ffmpeg (December 2026, whose
	// weights for HQX and whose flag of red, green and blue are corrected): the
	// same, bit for bit, for one file per profile, both fields included, and for
	// ten real files with field macroblocks, 12 bits and 4:4:4.
	const modules = "dnxhd_1;mp4mx_1;libx264_1";

	function test(name, with_modules, signal, tracks, pictures) {
		it('should decode ' + name + ' with worker', (done) => {
			create_structural_video_test(SOLVER, with_modules, TS + "DNXHD/" + signal, done, tracks, pictures);
		}).timeout(60000);
	}

	test('DNxHR LB with PCM sound', "isobmff_1;" + modules + ";libopusenc_1", "dnxhr_lb.mov", ['vide', 'soun'], 25);
	test('DNxHR HQX, 10 bits', "isobmff_1;" + modules, "dnxhr_hqx.mov", ['vide'], 25);
	test('DNxHR 444 in red, green and blue', "isobmff_1;" + modules, "dnxhr_444.mov", ['vide'], 12);
	test('DNxHD 120 of two fields in MXF', "mxfdmx_1;" + modules + ";libopusenc_1", "dnxhd_1080i.mxf", ['vide', 'soun'], 10);
	// one element for the whole track, which the demultiplexer cuts
	test('DNxHD 36 in OP-Atom', "mxfdmx_1;" + modules, "dnxhd_36.mxf", ['vide'], 10);
});
