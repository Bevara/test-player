
describe('#libaiff', () => {
	it('should decode M1F1-int16-AFsp.aif to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"libaiff_1",
			TS + "AIFF/M1F1-int16-AFsp.aif",
			TS + "out/libaiff/M1F1-int16-AFsp.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(30000);

	it('should decode M1F1-int24-AFsp.aif to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"libaiff_1",
			TS + "AIFF/M1F1-int24-AFsp.aif",
			TS + "out/libaiff/M1F1-int24-AFsp.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(30000);

	it('should decode ff-16b-1c-44100hz.aiff to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"libaiff_1",
			TS + "ff-16b-1c-44100hz.aiff",
			TS + "out/libaiff/ff-16b-1c-44100hz.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(30000);

	// libaiff reads floats of 32 bits only: the filter narrows those of 64. The
	// reference is the pipeline output, the same bytes as from the 32-bit file.
	//
	// The sound of testcard_gsm.aifc and testcard_g722.aifc is that of GSM/testcard.gsm
	// and G722/testcard.g722, wrapped by tools/wrap_aifc.py: another filter decodes
	// it, and the references are those of its own test.
	[
		['M1F1-float64C-AFsp.aif', 'libaiff_1', 'libaiff/M1F1-float64C-AFsp', 'floats of 64 bits'],
		['testcard_gsm.aifc', 'libaiff_1;libgsm_1', 'libgsm/testcard', 'GSM 06.10'],
		['testcard_g722.aifc', 'libaiff_1;libg722_1', 'libg722/testcard', 'G.722'],
	].forEach(([signal, filters, ref, label]) => {
		it('should decode ' + label + ' in AIFF-C to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				SOLVER_MINIMAL,
				filters,
				TS + "AIFF/" + signal,
				TS + "out/" + ref + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(30000);
	});
});
