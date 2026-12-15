describe('#libdsd', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// DSD, the 1-bit audio of Super Audio CD, in DSF and DFF (DSDIFF) files. The
	// filter reads the containers itself and goes to 16-bit PCM at 88.2 kHz (96
	// for the 48 kHz family) in two steps: dsd2pcm, by eight, then a lowpass of
	// its own.
	//
	// Where the signals come from: test_signals/tools/gen_dsd_samples.sh, 1 or
	// 2 s of TTA/testcard.tta through our own sigma-delta modulator and DSF/DFF
	// writer, as no free encoder was at hand. The 5.1 files carry a different
	// signal on every channel. DFF compressed with DST is refused by the filter
	// and not covered.
	//
	// What was checked (test_signals/tools/check_dsd_samples.py):
	// - WavPack, whose DSF and DFF readers are its own, reads the same bits;
	// - below 18 kHz the PCM is within 0.7 of a 16-bit step of the exact
	//   band-limited sound of those bits, computed by FFT without any filter,
	//   and as close to WavPack's own conversion;
	// - it is within 1.3 of the recording that was encoded, on every channel.
	// ffmpeg's decoder agrees too, but derives from dsd2pcm as well.
	//
	// The references are the pipeline outputs, identical to the native build.
	const cases = [
		['DSF, DSD64 stereo', 'testcard_dsd64_stereo', 'dsf'],
		['DFF, DSD64 stereo', 'testcard_dsd64_stereo', 'dff'],
		['DSF, DSD128 stereo', 'testcard_dsd128_stereo', 'dsf'],
		['DSF, DSD64 mono, first bit on top', 'testcard_dsd64_mono_msb', 'dsf'],
		['DFF, 3.072 MHz stereo', 'testcard_dsd64_48k_stereo', 'dff'],
		['DSF, DSD64 5.1', 'testcard_dsd64_51', 'dsf'],
		['DFF, DSD64 5.1', 'testcard_dsd64_51', 'dff'],
	];

	cases.forEach(([label, name, ext]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libdsd_1",
				TS + "DSD/" + name + "." + ext,
				TS + "out/libdsd/" + name + "_" + ext + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
