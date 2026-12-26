describe('#simplevid', () => {
	// The video codecs of the 1990s, in AVI and QuickTime files. The signals
	// come from test_signals/tools/gen_oldvid_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. The codecs
	// are exact, so the decoder was compared with ffmpeg picture by picture,
	// with test_signals/tools/check_oldvid_samples.py: all identical, on these
	// files and on the variants that gen_oldvid_samples.sh makes (1 to 32 bits,
	// grey, odd sizes).
	const modules = "simplevid_1;rgbyuv_1;mp4mx_1;libx264_1";
	const with_mov = "isobmff_1;" + modules;
	const with_avi = "avidmx_1;" + modules;

	function test(name, with_modules, signal, tracks, pictures) {
		it('should decode ' + name + ' with worker', (done) => {
			create_structural_video_test(SOLVER, with_modules, TS + signal, done, tracks, pictures);
		}).timeout(60000);
	}

	// its sound is 8-bit PCM at 22 kHz, which the Opus encoder has converted
	test('Cinepak with sound in AVI', with_avi + ";libopusenc_1", "CINEPAK/testcard.avi", ['vide', 'soun'], 24);
	test('Cinepak in QuickTime', with_mov, "CINEPAK/testcard.mov", ['vide'], 24);
	test('Microsoft Video 1', with_avi, "MSVIDEO1/testcard.avi", ['vide'], 24);
	test('Microsoft Video 1 in 256 colours', with_avi, "MSVIDEO1/testcard_8bit.avi", ['vide'], 24);
	test('Microsoft RLE in 256 colours', with_avi, "MSRLE/testcard.avi", ['vide'], 24);
	test('Microsoft RLE in 16 colours', with_avi, "MSRLE/testcard_4bit.avi", ['vide'], 24);
	test('QuickTime Animation', with_mov, "QTRLE/testcard.mov", ['vide'], 24);
	test('QuickTime Animation in 256 colours', with_mov, "QTRLE/testcard_8bit.mov", ['vide'], 24);
	test('Apple Video (RPZA)', with_mov, "RPZA/testcard.mov", ['vide'], 24);
	test('Apple Graphics (SMC)', with_mov, "SMC/testcard.mov", ['vide'], 24);
});
