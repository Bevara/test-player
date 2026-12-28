describe('#relief', () => {
	// HGT (SRTM) and DTED, heights drawn as a relief.
	//
	// Signals: test_signals/tools/gen_relief_samples.py, from heights of the USGS.
	//
	// Verification: the same heights as GDAL.
	//
	// References are the pipeline output, looked at.
	const files = [
		['N46W122.hgt', 'rainier', 'Mount Rainier, HGT'],
		['denali.dt1', 'denali', 'Denali, DTED level 1'],
	];
	files.forEach(([file, reference, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'relief_1',
				TS + 'RELIEF/' + file,
				TS + 'out/relief/' + reference + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
