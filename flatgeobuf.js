describe('#flatgeobuf', () => {
	// FlatGeobuf maps, passed on as GeoJSON to geomap.
	//
	// Signal: a test file of flatgeobuf (BSD), see test_signals/FLATGEOBUF/README.md.
	//
	// Verification: the same places as GDAL to the rounding, on 11 files.
	//
	// References are the pipeline output, looked at.
	const files = [
		['countries.fgb', 'countries', 'the countries of the world'],
	];
	files.forEach(([file, reference, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'flatgeobuf_1;geomap_1',
				TS + 'FLATGEOBUF/' + file,
				TS + 'out/flatgeobuf/' + reference + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
