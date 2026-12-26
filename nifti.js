describe('#nifti', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The signals come from test_signals/tools/gen_nifti_samples.py, which packs
	// the headers itself: a drawn head, nobody's, stored in every number type,
	// byte order and orientation. anatomical.nii and example4d.nii.gz are scans
	// from nibabel's tests (MIT, see NIFTI/LICENSE-nibabel-samples).
	//
	// The references are the pipeline's output (decode.mjs, mm_solver_minimal_1.0.1).
	// Each was compared with the slices nibabel 5.5 and numpy give - orientation,
	// scaling, window, interpolation: no pixel is further than 0.5 from the exact
	// value, which is the rounding to 8 bits. The files that hold the same head in
	// another storage give the same picture, but for a level on a few pixels when
	// it is in floating point.
	const same = [
		['uint8.nii', '8 bits'],
		['int8.nii', '8 bits signed'],
		['int16_be.nii', '16 bits signed, big endian'],
		['uint16_scaled.nii', '16 bits, slope and intercept'],
		['int32_be.nii', '32 bits signed, big endian'],
		['uint32.nii.gz', '32 bits'],
		['int64.nii.gz', '64 bits signed, NIfTI-2'],
		['uint64_be.nii.gz', '64 bits, big endian NIfTI-2'],
		['float32.nii', '32-bit floating point'],
		['float64_be.nii.gz', '64-bit floating point, big endian NIfTI-2'],
		['nifti2.nii', 'NIfTI-2'],
		['negative_slope.nii.gz', 'negative slope'],
		['extension.nii.gz', 'header extension'],
		['sagittal_qform.nii.gz', 'sagittal slices, qform'],
		['coronal_oblique.nii.gz', 'oblique coronal slices, sform'],
		['axial_oblique_qform.nii.gz', 'oblique axial slices, qform'],
		['no_orientation.nii.gz', 'no orientation'],
		['time4d.nii.gz', 'series, first volume'],
	];
	const others = [
		['float32_nan.nii.gz', 'NaN and infinite voxels'],
		['window.nii.gz', 'cal_min and cal_max'],
		['mask.nii.gz', 'mask of less than 1 % of the volume'],
		['rgb24.nii.gz', 'RGB'],
		['rgba32_be.nii.gz', 'RGBA'],
		['slice2d.nii', '2D, voxels 1 x 2 mm'],
		['slice2d_rgb.nii.gz', '2D, RGB'],
		['coronal_slice.nii.gz', 'one coronal slice'],
		['anatomical.nii', 'scan, big endian'],
		['example4d.nii.gz', 'scan, series with extensions'],
	];

	const draw = (signal, label, solver) => {
		it('should draw ' + signal + ' (' + label + ') to rgb with ' + solver, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				"nifti_1",
				TS + "NIFTI/" + signal,
				TS + "out/nifti/" + signal.replace(/\./g, '_') + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	};

	same.concat(others).forEach(([signal, label]) => draw(signal, label, SOLVER_MINIMAL));

	// The full solver reads through HTTP and goes by the first bytes.
	draw('int16_be.nii', '16 bits signed, big endian', SOLVER);
	draw('example4d.nii.gz', 'scan, series with extensions', SOLVER);

	// NRRD, MetaImage and MRC, from test_signals/tools/gen_volume_samples.py. The
	// head is that of uint8.nii: written by pynrrd and SimpleITK, it has to give the
	// same picture. 2,100 random volumes written by these two and by mrcfile were
	// compared with the NIfTI that nibabel writes of the same volume: no
	// difference of more than one level, but in one oblique file whose axes NIfTI
	// rounds to 32 bits; with the same axes it is identical too.
	[
		['head_raw.nrrd', 'uint8_nii', 'NRRD, 16 bits, big endian'],
		['head_gzip.nrrd', 'uint8_nii', 'NRRD, gzip'],
		['head_vector.nrrd', 'uint8_nii', 'NRRD, the first of two components'],
		['head_ascii.nrrd', 'head_ascii_nrrd', 'NRRD in letters'],
		['head_rgb.nrrd', 'head_rgb_nrrd', 'NRRD, RGB'],
		['head_int16.mha', 'uint8_nii', 'MetaImage, 16 bits signed'],
		['head_float.mha', 'uint8_nii', 'MetaImage, floating point, compressed'],
		['head_turned.mha', 'uint8_nii', 'MetaImage, its axes in another order'],
		['head_rgb.mha', 'head_rgb_mha', 'MetaImage, RGB'],
		['ring_float.mrc', 'ring_float_mrc', 'MRC, floating point'],
		['ring_int8.map.gz', 'ring_int8_map_gz', 'MRC, 8 bits signed, gzip'],
		['ring_half.mrc', 'ring_half_mrc', 'MRC, 16-bit floating point'],
		['ring_turned.ccp4', 'ring_turned_ccp4', 'MRC, big endian, lines along z'],
		['section.mrc', 'section_mrc', 'MRC, one section'],
	].forEach(([signal, ref, label]) => {
		it('should draw ' + signal + ' (' + label + ') to rgb with ' + SOLVER_MINIMAL, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"nifti_1",
				TS + "VOLUME/" + signal,
				TS + "out/nifti/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
