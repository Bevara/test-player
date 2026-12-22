describe('#rfpcm', () => {
	// WAVE files, decoded to wav: the source and the output have the same
	// extension, and GPAC then links one to the other without asking any filter.
	// The full solver copied the file, G.711 included, and the minimal one ended
	// with "No filter chain found". The audio tag now hands the source over as a
	// .wave when rfpcm is loaded (sourceUnlikeOutput in
	// webinterface/UniversalFns.ts).
	//
	// The M1F1 files are P. Kabal's (AFsp package, McGill University): stereo,
	// 8 kHz, 2.9 s, followed by a chunk of text that is not sound and that rfpcm
	// used to play. The references are the output of this chain, whose samples
	// are those ffmpeg gives, all 46986 of them. The A-law file comes twice: with
	// the plain header, and with the extensible one, where the codec is in the
	// sub-format - both must give the same bytes.
	const decode = (label, solver, modules, source, reference) => {
		for (const [where, inPlace] of [['with worker', false], ['without worker', true]])
			it('should decode ' + label + ' ' + where, (done) => {
				create_test('audio', 'universal-audio_1', solver, modules,
					TS + source, TS + reference, done, "wav", false, inPlace);
			}).timeout(30000);
	};

	for (const [name, solver] of [['the minimal solver', "mm_solver_minimal_1.0.1"], ['the full solver', SOLVER]]) {
		const G711 = "rfpcm_1;libg711_1";
		// written by writegen, which is what comes out here too: the file is its own reference
		decode('16-bit PCM on ' + name, solver, "rfpcm_1", "out/libg711/testcard_alaw.wav", "out/libg711/testcard_alaw.wav");
		decode('A-law on ' + name, solver, G711, "wav/M1F1-Alaw-AFsp.wav", "out/rfpcm/M1F1-Alaw.wav");
		decode('A-law with an extensible header on ' + name, solver, G711, "wav/M1F1-AlawWE-AFsp.wav", "out/rfpcm/M1F1-Alaw.wav");
		decode('mu-law on ' + name, solver, G711, "wav/M1F1-mulaw-AFsp.wav", "out/rfpcm/M1F1-mulaw.wav");
	}
	// 8 bits become 16 on the way to the wav output, in a filter the minimal solver does not have
	decode('8-bit PCM on the full solver', SOLVER, "rfpcm_1", "wav/M1F1-uint8-AFsp.wav", "out/rfpcm/M1F1-uint8.wav");
});
