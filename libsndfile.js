describe('#libsndfile', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// One filter, ten containers: the ones libsndfile reads and no other filter
	// does. WAV, AIFF and AU are left to their own filters, .iff to librecoil.
	// The CAF case is run twice, once with PCM and once with ALAC, which
	// libsndfile decodes itself - alacdec only takes ALAC from isobmff.
	//
	// Where the signals come from: test_signals/tools/gen_sndfile_samples.sh,
	// all cut from TTA/testcard.tta. Each container is written by something
	// other than libsndfile wherever possible (ffmpeg, sox's native handlers,
	// Apple's afconvert for ALAC-in-CAF, a stand-alone writer for XI); only PAF
	// is written by libsndfile itself, since nothing else writes it.
	//
	// What was checked (test_signals/tools/check_sndfile_samples.py): every
	// pipeline output was compared sample by sample with a second decoder -
	// ffmpeg for VOC, 8SVX, W64, RF64, NIST SPHERE, IRCAM, AVR and both CAFs,
	// a stand-alone reader for PAF and XI, which ffmpeg does not read. 0
	// differing samples in all eleven, same rate, channel count and length. On
	// top of that the 16-bit 44.1 kHz stereo outputs are identical to the first
	// 5 s of the TTA source they were cut from.
	//
	// Three things worth knowing:
	//  - XI has no sample-rate field; libsndfile reports 44100 Hz for every XI.
	//  - libsndfile's own XI writer leaves the sample length at 0 and relies on
	//    its reader falling back on the file length, which is why the XI signal
	//    is written by test_signals/tools/write_xi.py instead.
	//  - ffmpeg's CAF muxer writes ALAC with format flags 0, which libsndfile
	//    rejects ("Bad ALAC format flag value of 0"). afconvert's files, which
	//    set the bit depth there, decode.
	//
	// The references below are the pipeline outputs, captured as AGENTS.md
	// step 7c describes, once those comparisons had passed.
	const cases = [
		['Creative Voice 8-bit', 'VOC/testcard.voc', 'voc'],
		['Amiga 8SVX', '8SVX/testcard.8svx', '8svx'],
		['Sony Wave64', 'W64/testcard.w64', 'w64'],
		['RF64', 'RF64/testcard.rf64', 'rf64'],
		['NIST SPHERE', 'NIST/testcard.sph', 'sph'],
		['Berkeley/IRCAM/CARL', 'IRCAM/testcard.ircam', 'ircam'],
		['Audio Visual Research', 'AVR/testcard.avr', 'avr'],
		['Ensoniq PARIS', 'PAF/testcard.paf', 'paf'],
		['FastTracker 2 XI (16-bit DPCM)', 'XI/testcard.xi', 'xi'],
		['Core Audio Format (PCM)', 'CAF/testcard.caf', 'caf'],
		['Core Audio Format (ALAC)', 'CAF/testcard_alac.caf', 'alac_caf'],
	];

	cases.forEach(([label, signal, name]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libsndfile_1",
				TS + signal,
				TS + "out/libsndfile/testcard_" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
