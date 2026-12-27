describe('#libape', () => {
	// Monkey's Audio is lossless, so the reference is verifiable at the source:
	// the decoded PCM is byte for byte the WAV that was encoded to produce the
	// test file.
	it('should decode ff-16b-2c-44100hz.ape to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"libape_1",
			TS + "APE/ff-16b-2c-44100hz.ape",
			TS + "out/libape/ff-16b-2c-44100hz.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);

	// 24 bits, at the highest compression level ("insane", three neural filters
	// in a row). Encoded with the SDK's own mac tool. The reference is the
	// source cut to its 16 high bits, which is what the filter gives, byte for
	// byte.
	it('should decode ff-24b-2c-44100hz-insane.ape to 16-bit wav', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"libape_1",
			TS + "APE/ff-24b-2c-44100hz-insane.ape",
			TS + "out/libape/ff-24b-2c-44100hz-insane.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);
});
