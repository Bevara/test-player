describe('#libarchive', () => {
	// Comic books in RAR and 7z archives. The signals come from
	// test_signals/tools/gen_comic_samples.py, which writes the archives itself:
	// no free program makes RAR files. Their pages are out of order, and the
	// first one is the upright picture.
	//
	// The filter hands the page over as it is stored, so each test names the
	// decoder of its pictures. The references were captured from this pipeline.
	//
	// What was checked:
	// - the page extracted is byte for byte the one that was archived, on these
	//   four files; PNG and WebP pages are the source's pixels, and a JPEG one
	//   gives the same pixels as the JPEG file decoded alone;
	// - RAR 4, with libarchive: the 24 files of its own test archives that both
	//   it and unarr extract are identical;
	// - the reader, built natively with AddressSanitizer and
	//   UndefinedBehaviorSanitizer: 480,000 damaged archives, no fault.
	const signals = [
		["CBR/testcard.cbr", "libjpeg_1", "RAR 5, JPEG pages"],
		["CBR/testcard-rar4.cbr", "libpng_1", "RAR 4, solid, PNG pages"],
		["CBR/testcard-webp.cbr", "libwebp_1", "RAR 5, WebP pages"],
		["CB7/testcard.cb7", "libjpeg_1", "7z, JPEG pages"]
	];
	for (const [signal, decoder, what] of signals) {
		it('should show the first page of ' + signal + ' (' + what + ') with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libarchive_1;" + decoder,
				TS + signal,
				TS + "out/libarchive/" + signal.split("/")[1].replace(".", "-") + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	}

	// a page that lists several decoders gets the one that the picture needs
	it('should pick the decoder of the page among several, with the full solver', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER,
			"libarchive_1;libjpeg_1;libpng_1;libwebp_1;libgif_1",
			TS + "CBR/testcard-rar4.cbr",
			TS + "out/libarchive/testcard-rar4-cbr.png",
			done,
			"rgb"
		);
	}).timeout(60000);
});
