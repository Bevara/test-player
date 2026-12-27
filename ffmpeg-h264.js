describe('#ffmpeg-h264', () => {
	// H.264 beyond what the smaller decoders of the registry read (edge264,
	// openh264: 8 bits, 4:2:0, progressive): 10 bits, 4:2:2, 4:4:4, interlaced.
	// The decoder is the one of FFmpeg's libavcodec, built alone for 8 and 10
	// bits. The pictures are brought to 8 bits, 4:2:0, for libx264.
	//
	// What was checked: before that reduction, the pictures of the 10-bit 4:2:0,
	// 10-bit 4:2:2, 4:4:4 and 10-bit 4:4:4 files are those that ffmpeg gives, byte
	// for byte; after it and libx264, 58 to 64 dB with the source reduced by
	// ffmpeg. The numbers of pictures are those of ffprobe -count_frames.
	const cases = [
		['4:2:0, 10 bits', 'AVC/420_10.mp4', 752],
		['4:2:2, 10 bits', 'AVC/422_10.mp4', 752],
		['4:4:4, 10 bits', 'AVC/444_10.mp4', 752],
		['interlaced', 'H264/testcard_tff.mp4', 50],
	];
	cases.forEach(([label, file, pictures]) => {
		it('should decode H.264 ' + label, (done) => {
			create_structural_video_test(SOLVER, "isobmff_1;ffmpeg-h264_1;mp4mx_1;libx264_1", TS + file, done, ['vide'], pictures);
		}).timeout(120000);
	});
});
