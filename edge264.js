describe('#edge264', () => {
	// edge264 decodes H.264 Constrained Baseline, Main and High: CABAC,
	// B slices, weighted prediction, the 8x8 transform and scaling matrices.
	// It is the first decoder of the player to read the Main and High profiles,
	// which is what most H.264 files are; h264bsd stops at Constrained
	// Baseline.
	//
	// The references are ffmpeg's own decode of each file, as raw I420:
	// edge264 matches it byte for byte on all 50 pictures of all three
	// streams, natively and in the browser. The tag is asked for out=yuv, so
	// the output is the decoded pictures themselves and not an encode of them,
	// and a hash comparison is exact.
	//
	// The signals come from test_signals/tools/gen_h264_samples.sh: x264,
	// testsrc2, 2 s at 25 fps, 320x180. Main has 3 B frames and weighted P
	// prediction; High adds the B pyramid, the 8x8 transform and the JVT
	// scaling matrices.
	//
	// What edge264 does not read - interlaced coding (PAFF, MBAFF), 4:2:2,
	// 4:4:4, more than 8 bits - is refused at configure time, so the session
	// can try another decoder: testcard_tff.mp4 is refused that way.
	//
	// The library's threads stay off (n_threads = 0): a side module has none.
	const cases = [
		["testcard.mp4", "testcard.yuv", "Constrained Baseline"],
		["testcard_main.mp4", "testcard_main.yuv", "Main, B frames, weighted prediction"],
		["testcard_high.mp4", "testcard_high.yuv", "High, B pyramid, 8x8 transform, scaling matrices"],
	];
	for (const [signal, ref, what] of cases) {
		it('should decode ' + signal + ' (' + what + ') to the same pictures as ffmpeg', (done) => {
			create_test(
				"img",
				"universal-img_1",
				SOLVER,
				"isobmff_1;edge264_1",
				TS + "H264/" + signal,
				TS + "out/edge264/" + ref,
				done,
				"yuv"
			);
		}).timeout(120000);
	}

	// The encode path: decoded pictures go to x264 and into an MP4.
	it('should transcode testcard_high.mp4 through edge264 and x264', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;edge264_1;mp4mx_1;libx264_1",
			TS + "H264/testcard_high.mp4",
			done,
			['vide'],
			50
		);
	}).timeout(120000);
});
