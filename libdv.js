describe('#libdv', () => {
	// DV, what MiniDV and Digital8 camcorders record: raw .dv files, AVI files
	// of type 1 (the sound stays inside the frames) and of type 2 (a PCM track
	// too), QuickTime files. The signals come from
	// test_signals/tools/gen_dv_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. What was
	// checked against ffmpeg: pictures at 61 to 66 dB in luma, which is the
	// rounding of two inverse transforms, the 16-bit and 12-bit sound identical
	// sample for sample, and in the output 440 Hz on the left, 880 Hz on the
	// right, and the 4:3 or 16:9 shape.
	const with_dv = "libdv_1;mp4mx_1;libx264_1;libopusenc_1";

	it('should decode a raw PAL capture with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_dv,
			TS + "DV/testcard_pal.dv",
			done,
			['vide', 'soun'],
			50
		);
	}).timeout(60000);

	// 32 kHz, 12 bits: the other way a camcorder records its sound
	it('should decode a raw NTSC capture with 12-bit sound with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_dv,
			TS + "DV/testcard_ntsc_12bit.dv",
			done,
			['vide', 'soun'],
			59
		);
	}).timeout(60000);

	it('should decode a type-1 AVI file with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"avidmx_1;" + with_dv,
			TS + "DV/testcard_type1.avi",
			done,
			['vide', 'soun'],
			50
		);
	}).timeout(60000);

	it('should decode a type-2 AVI file with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"avidmx_1;" + with_dv,
			TS + "DV/testcard_type2.avi",
			done,
			['vide', 'soun'],
			50
		);
	}).timeout(60000);

	it('should decode a QuickTime file with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;" + with_dv,
			TS + "DV/testcard.mov",
			done,
			['vide', 'soun'],
			60
		);
	}).timeout(60000);

	// 50 and 100 Mb/s, by a decoder of its own (dvcpro.c): on 19 files, three of
	// them real ones of ffmpeg's test suite, its pictures are those of ffmpeg to
	// the bit. The signals come from test_signals/tools/gen_dvcpro_samples.sh,
	// and the tests of mxfdmx have more.
	it('should decode DVCPRO HD in 720 lines, in QuickTime, with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;" + with_dv,
			TS + "DV/dvcprohd_720p50.mov",
			done,
			['vide', 'soun'],
			20
		);
	}).timeout(60000);

	// the sound is in the frames
	it('should decode a raw DVCPRO50 capture with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_dv,
			TS + "DV/dvcpro50_ntsc.dv",
			done,
			['vide', 'soun'],
			11
		);
	}).timeout(60000);
});
