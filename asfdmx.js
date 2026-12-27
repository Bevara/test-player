describe('#asfdmx', () => {
	// Windows Media files: asfdmx reads the container, and each stream goes to the
	// filter that decodes it, ffmpeg-vc1 (VC-1, WMV 9), ffmpeg-msmpeg4 (WMV 7 and 8,
	// Microsoft MPEG-4) or libwma (WMA 1 and 2).
	//
	// Signals: test_signals/tools/gen_wmv_samples.py. wmv9_wma2 and wmv8 are cut
	// from videos of NASA, in the public domain; the others are written by ffmpeg.
	//
	// Verification against ffmpeg: every picture is there, at the same time, and
	// the same but for the encoder that follows (55 dB at worst); the sound is
	// within 1 on 16 bits (95 dB), with no offset. The same was done, with files
	// that are not ours to publish, for VC-1 Advanced, progressive and interlaced,
	// from ASF, MP4 and a transport stream, and for WMA Pro, Lossless and Voice
	// (ffmpeg-wmapro). No free encoder writes any of these.
	const files = [
		['wmv9_wma2.wmv', 'WMV 9 and WMA 2', 'asfdmx_1;ffmpeg-vc1_1;libwma_1', ['vide', 'soun'], 298],
		['wmv8.wmv', 'WMV 8', 'asfdmx_1;ffmpeg-msmpeg4_1', ['vide'], 180],
		['wmv7_wma1.wmv', 'WMV 7 and WMA 1', 'asfdmx_1;ffmpeg-msmpeg4_1;libwma_1', ['vide', 'soun'], 75],
		['msmpeg4v3.asf', 'Microsoft MPEG-4 version 3 and WMA 2', 'asfdmx_1;ffmpeg-msmpeg4_1;libwma_1', ['vide', 'soun'], 75],
		['divx3.avi', 'DivX 3 in AVI', 'avidmx_1;ffmpeg-msmpeg4_1', ['vide'], 75],
	];
	files.forEach(([file, what, filters, tracks, pictures]) => {
		it('should decode ' + what + ' with worker', (done) => {
			create_structural_video_test(
				SOLVER,
				filters + ';mp4mx_1;libx264_1',
				TS + 'WMV/' + file,
				done,
				tracks,
				pictures
			);
		}).timeout(60000);
	});

	// the video has no decoder there: that must not stop the sound
	it('should decode the sound of a video to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER,
			'asfdmx_1;libwma_1',
			TS + 'WMV/wmv9_wma2.wmv',
			TS + 'out/asfdmx/wmv9_wma2.wav',
			done,
			'wav',
			false,
			false
		);
	}).timeout(20000);
});
