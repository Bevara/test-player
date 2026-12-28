describe('#ser', () => {
	// SER, the uncompressed videos of astronomers.
	//
	// Signals: test_signals/tools/gen_camera_samples.py.
	//
	// Verification: the samples of the three files are identical to ffmpeg's; once
	// developed they are at 42 dB of the scene without its noise.
	const files = [
		['planet_mono_12bit.ser', 'greys on 12 bits'],
		['planet_bayer_8bit.ser', 'a Bayer sensor on 8 bits'],
		['planet_rgb_8bit.ser', 'RGB'],
	];
	files.forEach(([file, what]) => {
		it('should play ' + what + ' with worker', (done) => {
			create_structural_video_test(SOLVER, 'ser_1;mp4mx_1;libx264_1', TS + 'SER/' + file, done, ['vide'], 24);
		}).timeout(60000);
	});
});
