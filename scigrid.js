describe('#scigrid', () => {
	// oisst-20200101.nc is a daily sea surface temperature analysis of NOAA, in
	// the public domain; the others come from
	// test_signals/tools/gen_scigrid_samples.py, which says what each holds.
	//
	// The values the filter reads, built natively, were compared with those of
	// netCDF4 and h5py on these files and on 76 others (all types, both byte
	// orders, each compression it reads): no difference, before and after scale,
	// offset and missing values, but for infinities, which it draws as missing.
	// The colours were computed again with numpy's percentiles and matplotlib's
	// viridis: the same, pixel for pixel, but for a file of values near 1e308,
	// where numpy overflows. The pictures are those the script wrote.
	//
	// The references are the pipeline outputs, and the native build gives them
	// too. They date from when one filter read everything: since then libhdf5
	// reads HDF5 and NetCDF-4 and passes the array on as NetCDF classic, which
	// changes no pixel. A .nc file may be either, so scigrid looks first and
	// hands it over: these take the longest way, scigrid, libhdf5, scigrid.
	const cases = [
		['cdf1_float_time.nc', 'CDF-1, floats, records, latitudes from the north'],
		['cdf1_record_int16.nc', 'CDF-1, one 16-bit variable in unpadded records'],
		['cdf1_unsigned_byte.nc', 'CDF-1, unsigned bytes on a projected grid'],
		['cdf2_packed_int16.nc', 'CDF-2, packed integers, latitudes from the south'],
		['cdf5_uint16.nc', 'CDF-5, unsigned 16-bit integers'],
		['nc4_chunked_packed.nc', 'NetCDF-4, chunks, shuffle, deflate and checksums'],
		['nc4_curvilinear.nc4', 'NetCDF-4, a latitude for each point, in a group'],
		['oisst-20200101.nc', 'NetCDF-4, a real file'],
		['be_float64.h5', 'HDF5, big-endian doubles without dimension scales'],
		['le_int32_sparse.hdf5', 'HDF5, 32-bit integers with chunks never written'],
		['eos_swath_szip.he5', 'HDF-EOS5, szip, swath from the south and the east'],
		['image_indexed.h5', 'HDF5, picture with a palette'],
		['image_planes.h5', 'HDF5, picture in planes, from the bottom'],
		['image_rgb.h5', 'HDF5, rows x columns x 3 bytes'],
	];

	cases.forEach(([signal, label]) => {
		const classic = signal.startsWith('cdf');
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				classic ? "scigrid_1" : "scigrid_1;libhdf5_1",
				TS + "SCIGRID/" + signal,
				TS + "out/scigrid/" + signal.replace('.', '_') + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
