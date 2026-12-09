
describe('#openjpeg', () => {
	it('should decode Bretagne1.j2k to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "j2k/Bretagne1.j2k",
			TS + "out/openjpeg/Bretagne1.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	// it('should decode Bretagne1.j2k to rgb without worker', (done) => {
	// 	create_test('img',
	// 		'universal-img_1',
	// 		"mm_solver_minimal_1.0.1",
	// 		"openjpeg_1",
	// 		TS + "j2k/Bretagne1.j2k",
	// 		TS + "out/openjpeg/Bretagne1.png",
	// 		done,
	// 		"rgb",
	// 		false,
	// 		true
	// 	);
	// }).timeout(30000);

	it('should decode Bretagne1.j2k to png with worker', (done) => {
		create_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1;libpng_1",
			TS + "j2k/Bretagne1.j2k",
			TS + "out/openjpeg/bretagne1_libpng.png",
			done,
			"png",
			false,
			false
		);
	}).timeout(30000);

	/* HTJ2K (JPEG 2000 Part 15). Bretagne1_ht.j2k is the upstream non-regression
	 * codestream (uclouvain/openjpeg-data, input/nonregression/htj2k), lossless.
	 * Bretagne1_ht.jph wraps the same codestream byte for byte in a JPH file
	 * (test_signals/tools/wrap_jph.py), so both must give the same pixels.
	 * Reference: ffmpeg's independent JPEG 2000 decoder, rgb24; OpenJPEG 2.5.4
	 * native and this pipeline produce the same bytes (sha-256 9d87240604f5d752…).
	 * The upstream byte.jph (JPH file) and byte_causal.jhc (bare codestream)
	 * are 20x20 greyscale: j2kdec replicates grey on R, G and B (a grey
	 * pid has no adaptation path to writegen in this build). References: ffmpeg rgb24 on the codestream, identical to
	 * OpenJPEG 2.5.4 native on every pixel. */
	it('should decode HTJ2K Bretagne1_ht.j2k to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "HTJ2K/Bretagne1_ht.j2k",
			TS + "out/openjpeg/Bretagne1_ht.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	it('should decode HTJ2K Bretagne1_ht.jph to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "HTJ2K/Bretagne1_ht.jph",
			TS + "out/openjpeg/Bretagne1_ht.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	it('should decode greyscale HTJ2K byte.jph to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "HTJ2K/byte.jph",
			TS + "out/openjpeg/byte.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	it('should decode greyscale HTJ2K byte_causal.jhc to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "HTJ2K/byte_causal.jhc",
			TS + "out/openjpeg/byte_causal.png",
			done,
			"rgb"
		);
	}).timeout(30000);

	it('should decode Cevennes2.jp2 to rgb with worker', (done) => {
		create_pixel_test('img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"openjpeg_1",
			TS + "j2k/Cevennes2.jp2",
			TS + "out/openjpeg/Cevennes2.png",
			done,
			"rgb"
		);
	}).timeout(30000);
});
