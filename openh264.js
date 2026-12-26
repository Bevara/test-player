describe('#openh264', () => {
	// Cisco's OpenH264 decodes Constrained Baseline, Main and High,
	// progressive 8-bit 4:2:0. Its README still says Constrained Baseline
	// only; B slices came with release 2.1. The library is pinned at v2.7.0.
	//
	// The tag is asked for out=yuv, so the output is the decoded pictures as
	// raw I420 and the hash comparison is exact.
	//
	// On Constrained Baseline, OpenH264 matches ffmpeg byte for byte, so the
	// reference is the one edge264 uses. On streams with B slices it does
	// not: some macroblocks predicted in direct mode come out different, and
	// the error then spreads through the pictures that reference them. On
	// testcard_main.mp4 it is 171 samples in 6 pictures out of 50, on
	// testcard_high.mp4 92 samples in 10 pictures, never more than 2 (91.9
	// and 94.0 dB PSNR); on 4 s of a 1080p broadcast encode (CABAC, three B
	// frames, spatial direct, weighted prediction) 91 pictures out of 96
	// differ, by up to 23. ffmpeg and edge264 agree with each other on every
	// byte of the same files, and a native build of OpenH264 gives the same
	// pictures as this one: the difference is the library's. These two
	// references are OpenH264's output; what they guard is that it does not
	// change.
	//
	// Interlaced streams are refused at the SPS (testcard_tff.mp4), at
	// configure time, so the session can try another decoder.
	//
	// The worker threads of the library stay off (its default): a side
	// module has none.
	it('should decode testcard.mp4 (Constrained Baseline) to the same pictures as ffmpeg', (done) => {
		create_test(
			"img",
			"universal-img_1",
			SOLVER,
			"isobmff_1;openh264_1",
			TS + "H264/testcard.mp4",
			TS + "out/edge264/testcard.yuv",
			done,
			"yuv"
		);
	}).timeout(120000);

	for (const signal of ["testcard_main", "testcard_high"]) {
		it('should decode ' + signal + '.mp4 (B slices) as OpenH264 2.7.0 does', (done) => {
			create_test(
				"img",
				"universal-img_1",
				SOLVER,
				"isobmff_1;openh264_1",
				TS + "H264/" + signal + ".mp4",
				TS + "out/openh264/" + signal + ".yuv",
				done,
				"yuv"
			);
		}).timeout(120000);
	}

	it('should transcode testcard_high.mp4 through openh264 and x264', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;openh264_1;mp4mx_1;libx264_1",
			TS + "H264/testcard_high.mp4",
			done,
			['vide'],
			50
		);
	}).timeout(120000);
});
