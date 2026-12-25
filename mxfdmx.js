describe('#mxfdmx', () => {
	// MXF, the container of television production and of digital cinema, one
	// signal per codec it carries. They come from
	// test_signals/tools/gen_mxf_samples.sh.
	//
	// Structural tests, see create_structural_video_test in test.js. The
	// demultiplexer was compared with ffmpeg on 17 generated files and 12 real
	// ones (Avid, Sony, Omneon and others, from ffmpeg's own test suite): the
	// same bytes, cut at the same places, and the same samples of sound. The
	// pictures that leave the player were compared one by one with ffmpeg's: as
	// many, in the same order, at the same times, and the sound on the sample.
	const modules = "mxfdmx_1;isobmff_1;libx264_1;libopusenc_1";

	function test(name, more, file, tracks, pictures) {
		it('should play ' + name + ' in MXF with worker', (done) => {
			create_structural_video_test(
				SOLVER,
				modules + (more ? ";" + more : ""),
				TS + "MXF/" + file,
				done,
				tracks,
				pictures
			);
		}).timeout(90000);
	}

	// 4:2:2, that libmpeg2 brings to 4:2:0 for the encoder
	test('XDCAM HD422 (MPEG-2, B pictures, 24-bit sound)', "libmpeg2_1", "xdcam_hd422.mxf", ['vide', 'soun'], 50);
	// each channel has its own track
	test('XDCAM 1080i (MPEG-2, two tracks of sound)', "libmpeg2_1", "xdcam_1080i.mxf", ['vide', 'soun'], 25);
	test('IMX 50 (D-10, sound in AES3 blocks)', "libmpeg2_1", "imx50.mxf", ['vide', 'soun'], 10);
	// goes into the mp4 as it is. Its index does not say in which order the
	// pictures are shown: the demultiplexer reads it in the pictures
	test('H.264 with B pictures', "", "avc_long.mxf", ['vide', 'soun'], 50);
	test('DV', "libdv_1", "dv25.mxf", ['vide', 'soun'], 20);
	test('ProRes 422', "prores_1", "prores.mxf", ['vide', 'soun'], 25);
	test('JPEG 2000 4:2:2 in 10 bits', "openjpeg_1", "j2k_422_10.mxf", ['vide', 'soun'], 25);
	// XYZ colours, that openjpeg turns into RGB and rgbyuv into YUV
	test('digital cinema (JPEG 2000 in XYZ)', "openjpeg_1;rgbyuv_1", "cinema.mxf", ['vide'], 12);

	// One track of sound in one element, as Avid stores it. The reference was
	// captured from the pipeline; its samples are those of ffmpeg, cut to 16
	// bits.
	it('should extract the sound of an OP-Atom file with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER_MINIMAL,
			"mxfdmx_1",
			TS + "MXF/sound_opatom.mxf",
			TS + "out/mxfdmx/sound_opatom.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(30000);
});
