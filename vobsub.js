describe('#vobsub', () => {
	// VobSub, the subtitles of DVDs: pictures, shown here as a video.
	//
	// Signal: test_signals/tools/gen_subtitle_samples.py, encoded by ffmpeg.
	//
	// Verification: the same shapes as ffmpeg's on this file and on 18 subtitles of a real
	// disc. The colours, which are in another file, are not read.
	it('should show the subtitles of a DVD with worker', (done) => {
		create_structural_video_test(SOLVER, 'vobsub_1;mp4mx_1;libx264_1', TS + 'SUBTITLES/dvd.sub', done, ['vide'], 8);
	}).timeout(60000);
});
