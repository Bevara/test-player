describe('#libadm', () => {
	// The Audio Definition Model (ITU-R BS.2076) rendered in stereo as ITU-R
	// BS.2127 says, through libadm and libear, of the EBU, and what the filter
	// adds to them. In WAV and BW64 files.
	//
	// Signals: made by test-signals/tools/gen_adm_samples.py.
	//
	// Verification: the output of this chain is that of the EBU ADM Renderer,
	// the reference of the recommendation, within 1 unit of 32768 on the three
	// signals. The same code built natively agrees with it within 4e-7 of full
	// scale on some 200 files drawn at random.
	//
	// References are the pipeline output, saved as the chain produced it.
	[
		['objects.wav', 'three objects that move'],
		['bed.bw64', 'a 5.1.4 bed and an object in a room'],
		['field.wav', 'a sound field of the third order'],
	].forEach(([file, what]) => {
		it('should render ADM, ' + what + ', to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				SOLVER_MINIMAL,
				// rfpcm: the tag then gives a .wav to a filter instead of copying it
				file.endsWith('.wav') ? "libadm_1;rfpcm_1" : "libadm_1",
				TS + "ADM/" + file,
				TS + "out/libadm/" + file.replace(/\.[^.]*$/, '') + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});

	// two channels without description come out unchanged
	[['A-law', 'Alaw'], ['mu-law', 'mulaw'], ['8-bit', 'uint8']].forEach(([label, name]) => {
		it('should play a plain WAV file, ' + label + ', to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				SOLVER_MINIMAL,
				"libadm_1;rfpcm_1",
				TS + "wav/M1F1-" + name + "-AFsp.wav",
				TS + "out/rfpcm/M1F1-" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
