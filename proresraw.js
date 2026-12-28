describe('#proresraw', () => {
	// Apple ProRes RAW in QuickTime files, made by test_signals/tools/gen_prores_raw_samples.py.
	//
	// Structural tests, see create_structural_video_test in test.js. The samples of the
	// sensor were compared with those of ffmpeg 9.1 (the same, bit for bit) and of the
	// decoder of macOS (at most 40 away, out of 65535), in December 2026.
	const modules = "isobmff_1;proresraw_1;mp4mx_1;libx264_1";

	it('should decode ProRes RAW with worker', (done) => {
		create_structural_video_test(SOLVER, modules, TS + "PRORES_RAW/prores_raw.mov", done, ['vide'], 10);
	}).timeout(60000);

	it('should decode ProRes RAW HQ, with a curve and margins, with worker', (done) => {
		create_structural_video_test(SOLVER, modules, TS + "PRORES_RAW/prores_raw_hq.mov", done, ['vide'], 5);
	}).timeout(60000);
});
