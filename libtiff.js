describe('#libtiff', () => {
	// KNOWN LIMITATION - "rgba" fails for this filter too (same static-caps
	// filter-graph-resolution issue as libpng/libjxl/libjpeg, see the detailed
	// note in test-player/libpng.js). Using "rgb" instead, which matches the
	// decoder's default output format.
	it('should decode CCITT_1.TIF to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libtiff_1",
			TS + "CCITT_1.TIF",
			TS + "out/libtiff/CCITT_1.rgb",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode G4.TIF to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libtiff_1",
			TS + "G4.TIF",
			TS + "out/libtiff/G4.rgb",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode G32D.TIF to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libtiff_1",
			TS + "G32D.TIF",
			TS + "out/libtiff/G32D.rgb",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode FLAG_T24.TIF to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libtiff_1",
			TS + "FLAG_T24.TIF",
			TS + "out/libtiff/FLAG_T24.rgb",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode XING_T24.TIF to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libtiff_1",
			TS + "XING_T24.TIF",
			TS + "out/libtiff/XING_T24.rgb",
			done,
			"rgb"
		);
	}).timeout(60000);

	// Maps, elevations and measures. The signals come from
	// test_signals/tools/gen_geotiff_samples.py (see GEOTIFF/README.md). The means
	// of their pixels are those of GDAL 3.12, here and on 229 of its own test files
	// and of rasterio's. The references are the pipeline outputs.
	[
		['whitney', 'elevations in floating point, with a part that is not known'],
		['earth', 'elevations of land and sea on 16 bits, big-endian'],
		['classes', 'classes with a palette'],
		['sentinel2', 'four named bands of a satellite, in Zstandard'],
		['ortho', 'a cloud optimized BigTIFF in JPEG, with a mask'],
		['waves', 'a measure in floating point without a place on Earth'],
	].forEach(([name, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test('img',
				'universal-img_1',
				SOLVER_MINIMAL,
				// the strips and tiles in JPEG are left to the decoder of that format
				label.includes('JPEG') ? 'libtiff_1;libjpeg_1' : 'libtiff_1',
				TS + "GEOTIFF/" + name + ".tif",
				TS + "out/libtiff/" + name + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
