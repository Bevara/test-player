describe('#grib', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The signals come from test_signals/tools/gen_grib_samples.py, which writes the
	// same made-up field with ecCodes in every storage; gfs_t2m.grib2 is a field of
	// the Global Forecast System (NOAA, public domain, see GRIB/PROVENANCE.md).
	//
	// The references are the pipeline's output (decode.mjs, mm_solver_minimal_1.0.1).
	// The values behind them were compared with those of ecCodes 2.50: the same
	// points are missing, and the difference is the rounding of a double (2e-16 of
	// the value). The colours were compared with numpy's percentiles and
	// matplotlib's viridis: the same, but for a few points that fall exactly between
	// two of the 256 colours.
	//
	// Files that hold the same values in another storage share one reference.
	const signals = {
		simple: [
			['simple.grib2', 'simple packing'],
			['ieee64.grib2', '64-bit floating point'],
			['jpeg2000.grib2', 'JPEG 2000'],
			['png.grib2', 'PNG'],
			['ccsds.grib2', 'CCSDS'],
			['heading.grib2', 'after the heading of a bulletin'],
			['several.grib2', 'after a field on a reduced grid, which is not read'],
		],
		// ecCodes rounds the values of the first three to a sixteenth
		complex: [
			['complex.grib2', 'complex packing'],
			['spatial1.grb2', 'first-order spatial differencing'],
			['spatial2.grb2', 'second-order spatial differencing'],
			['edition1.grib', 'edition 1'],
		],
		bitmap: [
			['bitmap.grib2', 'bitmap'],
			['bitmap_jpeg2000.grib2', 'bitmap, JPEG 2000'],
			['bitmap_png.grib2', 'bitmap, PNG'],
			['bitmap_ccsds.grib2', 'bitmap, CCSDS'],
			['bitmap_scan_70.grib2', 'bitmap, columns that alternate'],
			['bitmap_previous.grib2', 'bitmap of the previous field'],
			['missing_complex.grib2', 'missing values in the groups'],
			['missing_spatial1.grib2', 'primary and secondary missing values, first-order differencing'],
			['missing_spatial2.grib2', 'missing values, second-order differencing'],
		],
		edition1_bitmap: [['edition1_bitmap.grb', 'edition 1, bitmap']],
		ieee32: [['ieee32.grib2', '32-bit floating point']],
		gaussian: [['gaussian.grib2', 'Gaussian grid']],
		mercator: [['mercator.grib2', 'Mercator grid']],
		polar: [['polar.grib2', 'polar stereographic grid']],
		lambert: [['lambert.grib2', 'Lambert conformal grid']],
		constant: [['constant.grib2', 'a single value, no data']],
		large: [['large.grib2', '5000 points wide, one out of two']],
		small: [['small.grib2', '9 x 5 points, enlarged']],
		gfs_t2m: [['gfs_t2m.grib2', 'temperature of a GFS analysis']],
	};
	for (let scan = 0x10; scan < 0x100; scan += 0x10)
		signals.simple.push(['scan_' + scan.toString(16) + '.grib2', 'scanning mode 0x' + scan.toString(16)]);

	const draw = (signal, label, reference, solver) => {
		it('should draw ' + signal + ' (' + label + ') to rgb with ' + solver, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				// the fields packed in JPEG 2000 are left to the decoder of that format
				signal.includes('jpeg2000') ? 'grib_1;openjpeg_1' : 'grib_1',
				TS + "GRIB/" + signal,
				TS + "out/grib/" + reference + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	};

	Object.entries(signals).forEach(([reference, files]) =>
		files.forEach(([signal, label]) => draw(signal, label, reference, SOLVER_MINIMAL)));

	// The full solver reads through HTTP and goes by the first bytes.
	draw('gfs_t2m.grib2', 'temperature of a GFS analysis', 'gfs_t2m', SOLVER);
	draw('jpeg2000.grib2', 'JPEG 2000', 'simple', SOLVER);
	draw('edition1.grib', 'edition 1', 'complex', SOLVER);
});
