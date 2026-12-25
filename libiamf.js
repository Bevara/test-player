describe('#libiamf', () => {
	// IAMF (Immersive Audio Model and Formats) through the reference decoder of
	// the Alliance for Open Media, libiamf, and its renderer, oar, in stereo.
	// Opus, AAC, FLAC and PCM are decoded inside the module.
	//
	// Signals: test streams of the Alliance, see test-signals/IAMF/README.md.
	//
	// Verification, with the same code built natively: against the sound the
	// Alliance publishes for its streams, 216 lossless mixes, of which 210 above
	// the 80 dB it asks for, and 134 lossy ones; lengths always the same. The
	// output of this chain is that of the native build within 1 unit of 32768
	// with Opus, 2 with AAC, and the same with FLAC and PCM.
	//
	// References are the pipeline output, saved as the chain produced it.
	const files = [
		['bed_7.1.4_opus.iamf', 'a 7.1.4 bed in Opus'],
		['ambisonics_stereo_opus.iamf', 'an ambisonics field mixed with stereo, in Opus'],
		['scalable_5.1_aac.iamf', 'a 5.1 bed in two layers of AAC'],
		['ambisonics_flac.iamf', 'an ambisonics field in FLAC'],
		['stereo_pcm24.iamf', '24-bit PCM in stereo'],
		['bed_5.1_stereo_opus.mp4', 'a 5.1 bed mixed with stereo, in MP4'],
	];
	files.forEach(([file, what]) => {
		const mp4 = file.endsWith('.mp4');
		it('should decode IAMF, ' + what + ', to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				// isobmff needs the full solver
				mp4 ? SOLVER : SOLVER_MINIMAL,
				mp4 ? "isobmff_1;libiamf_1" : "libiamf_1",
				TS + "IAMF/" + file,
				TS + "out/libiamf/" + file.replace(/\.[^.]*$/, '') + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
