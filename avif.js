describe('#avif', () => {
	// avifdmx demux + libaom AV1 decode, on the "img" tag.
	//
	// Until 2026-12-25 nothing came out: av1dec only gave YUV, which nothing
	// converts for the "rgb" output, and the session ended on "No suitable
	// filter to adapt caps". The test had no reference and stayed green, since
	// decodingPromise resolves all the same: hence the pixel comparison.
	//
	// Where the reference comes from: the chain itself, checked against the AVIF
	// decoder of macOS (sips): 0.39 of a level apart on average, 1 at most, on
	// a grid of 36960 samples. The stream is 8-bit 4:2:0, BT.601, full range.
	it('should decode example.avif to rgb with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER,
			"avif_1;libaom_1",
			TS + "heif/example.avif",
			TS + "out/avif/example.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// Samples that are not 8-bit YUV: taking them for it gives noise or
	// wrong colours. Made by test_signals/tools/gen_avif_samples.py;
	// the references come from the chain, compared with libavif: nothing apart
	// for the lossless one (stored as G, B and R), 1 level at most in 12-bit
	// 4:4:4. In 4:2:0 libavif smooths the chroma between two samples and the
	// filter repeats it: up to 20 levels on the edges, 1 on average.
	for (const name of ["ramp_10bit", "ramp_12bit_444", "ramp_lossless"]) {
		it('should decode ' + name + '.avif to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER,
				"avif_1;libaom_1",
				TS + "AV1/" + name + ".avif",
				TS + "out/avif/" + name + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	}
});
