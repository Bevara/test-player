describe('#dicom', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The signals come from test_signals/tools/gen_dicom_samples.py: the test
	// card (and, for HTJ2K, HTJ2K/Bretagne1_ht.j2k) written by pydicom, then
	// converted and compressed by DCMTK 3.7.1 and OpenJPEG. No patient data.
	// The references are the pipeline's output (decode.mjs), with the modules
	// each case names; with all of them loaded at once, on mm_solver_1.0.10,
	// the pixels are the same.
	//
	// dicom_1 reads the file and hands a compressed frame to its decoder;
	// grey frames leave as 16-bit grey, which greywin_1 rescales and windows
	// (DICOM's Modality and VOI LUTs) to RGB.
	//
	// What was checked against a second implementation:
	// - native and RLE pixels: identical to pydicom's;
	// - every displayed picture DCMTK can produce: identical to dcm2img
	//   (+Wi 1, or +Wm without a window) pixel for pixel, except the two lossy
	//   JPEG ones - baseline within 3/255, 12-bit extended within 1/255: two
	//   different inverse DCTs;
	// - the lossless JPEG, JPEG-LS and JPEG 2000 files give exactly the
	//   pictures of the uncompressed ones;
	// - JPEG 2000, which DCMTK's free edition does not decode: identical to
	//   Pillow's decoding (OpenJPEG) windowed in numpy, and HTJ2K identical
	//   to Pillow's decoding of the codestream.
	// JPEG-LS goes through libcharls_1, which needs the full solver.
	const MIN = "mm_solver_minimal_1.0.1";
	const cases = [
		['ct_signed_implicit', 'dicom_1;greywin_1', MIN, 'implicit VR, 16 bits signed, window 500/1500'],
		['ct_12bit_explicit', 'dicom_1;greywin_1', MIN, 'explicit VR, 12 bits, rescale -1024'],
		['ct_12bit_deflated', 'dicom_1;greywin_1', MIN, 'deflated explicit VR'],
		['mr_16bit_big_endian', 'dicom_1;greywin_1', MIN, 'explicit VR big endian, no window: min-max'],
		['mono1_8bit', 'dicom_1;greywin_1', MIN, 'MONOCHROME1'],
		['ct_signed_rle', 'dicom_1;greywin_1', MIN, 'RLE, 16 bits signed'],
		['rgb_planar', 'dicom_1', MIN, 'RGB, planar'],
		['ybr_full', 'dicom_1', MIN, 'YBR_FULL'],
		['palette', 'dicom_1', MIN, 'PALETTE COLOR'],
		['rgb_rle', 'dicom_1', MIN, 'RLE, RGB'],
		['rgb_jpeg_baseline', 'dicom_1;libjpegxt_1', MIN, 'JPEG baseline'],
		['ct_12bit_jpeg_extended', 'dicom_1;greywin_1;libjpegxt_1', MIN, 'JPEG extended, 12 bits'],
		['ct_signed_jpeg_lossless', 'dicom_1;greywin_1;libjpegxt_1', MIN, 'JPEG lossless, 16 bits signed'],
		['ct_12bit_j2k', 'dicom_1;greywin_1;openjpeg_1', MIN, 'JPEG 2000 lossless'],
		['ct_12bit_j2k_lossy', 'dicom_1;greywin_1;openjpeg_1', MIN, 'JPEG 2000'],
		['rgb_htj2k', 'dicom_1;openjpeg_1', MIN, 'HTJ2K, RGB'],
		['ct_signed_jpegls', 'dicom_1;greywin_1;libcharls_1', window.SOLVER, 'JPEG-LS lossless, 16 bits signed'],
		['ct_12bit_jpegls_near', 'dicom_1;greywin_1;libcharls_1', window.SOLVER, 'JPEG-LS near-lossless, 12 bits'],
	];
	cases.forEach(([name, modules, solver, what]) => {
		it('should decode DICOM/' + name + '.dcm (' + what + ') to rgb', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				modules,
				TS + 'DICOM/' + name + '.dcm',
				TS + 'out/dicom/' + name + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
