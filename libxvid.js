describe('#libxvid', () => {
	// MPEG-4 part 2 (Xvid, DivX) in AVI, brought to H.264 for the browser.
	// libxvid keeps a picture back when the stream has B pictures, and says so:
	// until 1.0.11 the filter sent one all the same, with what was in memory.
	// The numbers of pictures are those of ffprobe -count_frames.
	//
	// What was checked: 8 pictures of each of two Xvid files are those of ffmpeg,
	// byte for byte; those of the test card are within 67 dB, the inverse
	// transforms of the two decoders being different.
	it('should decode MPEG-4 with B pictures', (done) => {
		create_structural_video_test(SOLVER, "avidmx_1;libxvid_1;mp4mx_1;libx264_1", TS + "xvid/testcard_bframes.avi", done, ['vide'], 50);
	}).timeout(60000);

	it('should decode an Xvid film with its MP3 sound', (done) => {
		create_structural_video_test(SOLVER, "avidmx_1;libxvid_1;libmad_1;mp4mx_1;libx264_1;libopusenc_1", TS + "xvid/Big_Buck_Bunny_Trailer_400p.avi", done, ['vide', 'soun'], 813);
	}).timeout(120000);
});
