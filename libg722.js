describe('#libg722', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// Raw ITU-T G.722 (.g722: one octet per pair of samples, no header),
	// decoded by libg722 (Sippy; CMU / Steve Underwood lineage) to 16-bit mono
	// at 16 kHz. The page cannot pass a filter argument, so only the default
	// mode is exercised: 64 kbit/s, which is what ffmpeg, RTP and the ITU
	// test sequences carry.
	//
	// Where the signals come from: test_signals/tools/gen_g722_samples.sh,
	// TTA/testcard.tta down-mixed to 16 kHz mono (10 s) and encoded by ffmpeg.
	// testcard.g722 uses its default settings, whose output is identical,
	// byte for byte, to the ITU-T reference encoder (G.191 STL, encg722);
	// testcard_trellis.g722 uses -trellis 8, a different bitstream from the
	// same audio.
	//
	// What was checked (test_signals/tools/check_g722_samples.py): both
	// pipeline outputs are identical, sample for sample, to the ITU-T
	// reference decoder (STL decg722) and to ffmpeg's decoder. Natively,
	// libg722 also reproduces the ITU's own reference outputs (STL
	// test_data/outsp1, 2 and 3.bin) in all three modes, once the auxiliary
	// bits are shifted out of each octet at 56 and 48 kbit/s - which the
	// filter does, since libg722 expects right-aligned 7- and 6-bit codes.
	//
	// The references below are the pipeline outputs, captured as AGENTS.md
	// step 7c describes, once those comparisons had passed.
	['testcard', 'testcard_trellis'].forEach((name) => {
		it('should decode G.722 ' + name + '.g722 to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libg722_1",
				TS + "G722/" + name + ".g722",
				TS + "out/libg722/" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
