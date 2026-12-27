describe('#edf', () => {
	// Recordings of electroencephalographs and the like, drawn as curves.
	//
	// Signals: test_signals/tools/gen_edf_segy_samples.py, all computed.
	//
	// Verification: every sample has the value that pyEDFlib gives, for sleep.edf,
	// eeg32.bdf, the EDF+ and BDF+ files of Teunis van Beelen's test generator and a
	// recording of 64 channels of PhysioNet. pyEDFlib does not read pause.edf.
	//
	// References are the pipeline output, looked at.
	const files = [
		['sleep.edf', 'a sleep study, EDF+'],
		['eeg32.bdf', '32 channels of 24 bits, BDF'],
		['pause.edf', 'a recording up to its pause, EDF+D'],
	];
	files.forEach(([file, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'edf_1',
				TS + 'EDF/' + file,
				TS + 'out/edf/' + file.replace(/\..*/, '') + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
