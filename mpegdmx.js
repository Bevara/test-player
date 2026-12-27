describe('#mpegdmx', () => {
	// MPEG transport streams (.ts, .m2ts) and program streams (.vob, .mpg),
	// through GPAC's two demultiplexers. The signals come from
	// test_signals/tools/gen_mpeg_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. What the
	// output must look like was checked with
	// test_signals/tools/check_mpeg_samples.py, against ffmpeg's reading of the
	// same files: 100 pictures out of 100 in every case, in order, at the same
	// times and with the same shape on screen, the same tones on each channel,
	// and the sound within 2 ms of where it was against the picture.
	//
	// H.264 has no decoder here on purpose: the browser plays it, so it goes
	// into the mp4 as it is. libx264_1 is still needed, see libde265.js.
	const with_video = "mpegdmx_1;mp4mx_1;libx264_1";

	it('should demultiplex an HLS segment (H.264 + AAC in TS) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";rfnalu_1;libfaad_1",
			TS + "TS/testcard_hls.ts",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	it('should demultiplex an SD broadcast (MPEG-2 + MP2 in TS) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";libmpeg2_1;libmad_1;libopusenc_1",
			TS + "TS/testcard_dvb.ts",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	it('should demultiplex an HD broadcast (HEVC + AAC in TS) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";rfnalu_1;libde265_1;libfaad_1",
			TS + "TS/testcard_hevc.ts",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	// 192-byte packets: each has a 4-byte time stamp in front
	it('should demultiplex an AVCHD recording (H.264 1080i + AC-3 in M2TS) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";rfnalu_1;liba52_1;libopusenc_1",
			TS + "TS/testcard_avchd.m2ts",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	// Only its I pictures carry a time stamp, as on a DVD. The others are
	// placed by the decoder, in display order.
	it('should demultiplex a DVD title (MPEG-2 + AC-3 in VOB) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";libmpeg2_1;liba52_1;libopusenc_1",
			TS + "PS/testcard.vob",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	// The sound is at 44.1 kHz, which Opus does not take: it is resampled
	it('should demultiplex a Video CD track (MPEG-1 + MP2 in MPG) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			with_video + ";libmpeg2_1;libmad_1;libopusenc_1",
			TS + "PS/testcard_vcd.mpg",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	// A .mpg may be a bare video stream. Named as the only reader of .mpg files,
	// the demultiplexer hands it over whole. Checked by hand without "with" too,
	// where the solver finds both filters by itself.
	it('should hand over a .mpg that is a bare MPEG-1 stream with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"mpegdmx_1;mp4mx_1;libx264_1;libmpeg2_1",
			TS + "mpeg1/centaur_1.mpg",
			done,
			['vide'],
			419
		);
	}).timeout(60000);
});
