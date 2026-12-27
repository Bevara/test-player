describe('#ffmpeg-ffv1', () => {
	// FFV1 is the one codec here whose reference implementation is ffmpeg
	// itself: it was designed inside ffmpeg. So this is libavcodec with the FFV1
	// decoder alone, 96 KB once compressed.
	//
	// The pictures are brought to 8 bits, 4:2:0, for libx264. Before the encoding,
	// 21 formats of pixels (YUV of every subsampling, grey, RGB, 8 to 16 bits) were
	// compared with ffmpeg: the same bytes on 8 bits, at most 1 of difference (2
	// for RGB) where a deeper sample is rounded.
	//
	// The samples of the PCM track are those of the file, bit for bit.
	//
	// Signals: testcard.avi is a synthetic pattern, the others come from
	// test_signals/tools/gen_matroska_samples.py. The numbers of pictures are
	// those of ffprobe -count_frames.
	const cases = [
		['4:2:0 in AVI', 'avidmx_1', 'testcard.avi', ['vide'], 50],
		['4:2:2 on 10 bits and PCM on 24 bits, as archives keep them, in Matroska', 'webmdmx_1', 'archive_422_10.mkv', ['vide', 'soun'], 75],
		['RGB on 16 bits in Matroska', 'webmdmx_1', 'rgb_16.mkv', ['vide'], 25],
		['grey on 10 bits in Matroska', 'webmdmx_1', 'grey_10.mkv', ['vide'], 25],
	];
	cases.forEach(([label, demuxer, file, tracks, pictures]) => {
		it('should decode FFV1 ' + label + ' with worker', (done) => {
			create_structural_video_test(SOLVER, demuxer + ";ffmpeg-ffv1_1;mp4mx_1;libx264_1", TS + 'FFV1/' + file, done, tracks, pictures);
		}).timeout(120000);
	});
});
