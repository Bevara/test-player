describe('#mseed', () => {
	// miniSEED, the records of seismometers.
	//
	// Signals: test files of libmseed (Apache 2.0), see test_signals/MSEED/README.md.
	//
	// Verification: the same samples as ObsPy on the files of version 2 of libmseed, and the
	// same in version 3 as in version 2.
	//
	// References are the pipeline output, looked at.
	const files = [
		['chile2010.mseed', 'chile2010', 'an earthquake, version 2'],
		['chile2010.mseed3', 'chile2010_v3', 'an earthquake, version 3'],
	];
	files.forEach(([file, reference, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'mseed_1',
				TS + 'MSEED/' + file,
				TS + 'out/mseed/' + reference + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
