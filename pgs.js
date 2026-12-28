describe('#pgs', () => {
	// PGS, the subtitles of Blu-ray discs: pictures, shown here as a video.
	//
	// Signal: test_signals/tools/gen_subtitle_samples.py. It has a fade (four palettes for
	// the same picture), two pictures at once, and one that is cut.
	//
	// Verification: the same luma as ffmpeg's, to the rounding, on this file and on a part
	// of a real disc; but for the cut, that ffmpeg does not make.
	it('should show the subtitles of a Blu-ray with worker', (done) => {
		create_structural_video_test(SOLVER, 'pgs_1;mp4mx_1;libx264_1', TS + 'SUBTITLES/bluray.sup', done, ['vide'], 11);
	}).timeout(60000);
});
