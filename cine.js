describe('#cine', () => {
	// Phantom Cine, the files of high-speed cameras.
	//
	// Signals: test_signals/tools/gen_camera_samples.py.
	//
	// Verification: the samples of the 8 and 12-bit files, and those of a file of a real
	// camera (bayer_gbrg8.cine of ffmpeg's tests), are identical to ffmpeg's. Once
	// developed, that file is at 39 dB of ffmpeg's own interpolation. ffmpeg does not
	// unpack 10-bit samples: those were compared with the scene that they come from.
	const files = [
		['bayer_12bit.cine', 'a Bayer sensor on 12 bits, with a white balance'],
		['bayer_10bit_packed.cine', 'a Bayer sensor, packed on 10 bits'],
		['grey_8bit.cine', 'greys on 8 bits'],
	];
	files.forEach(([file, what]) => {
		it('should play ' + what + ' with worker', (done) => {
			create_structural_video_test(SOLVER, 'cine_1;mp4mx_1;libx264_1', TS + 'CINE/' + file, done, ['vide'], 24);
		}).timeout(60000);
	});
});
