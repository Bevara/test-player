describe('#libmupdf', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The filter draws the first page of a document on white, at 144 dpi; a
	// comic book's page keeps the size of its picture.
	//
	// Where the signals come from: all are generated, and public domain.
	// test_signals/tools/gen_document_samples.py writes testcard-page.xps, the
	// book in its three formats and testcard.cbt from the specifications of the
	// formats. testcard.xps and testcard.cbz are older and simpler.
	//
	// What was checked:
	// - XPS, with 47 pages that Microsoft publishes next to its own rendering
	//   of them (the conformance suite of Windows, not redistributed here): the
	//   same but for antialiasing, except radial gradients whose origin lies on
	//   the edge of their ellipse or beyond, and a few joins of wide lines;
	// - CBZ and CBT, with Pillow: the page that comes first, its size, and its
	//   pixels (a mean difference of at most 1 level in JPEG pages, none in
	//   PNG ones);
	// - EPUB, FictionBook and Mobipocket, whose layout belongs to the reader:
	//   Tesseract reads the whole paragraph back from each page;
	// - the module, with the same code built natively: 308 documents, of which
	//   264 give the same pixels, 19 the same but for at most 0.2 % of them,
	//   and 25 are refused by both. Both solvers give the same.
	const signals = ["XPS/testcard-page.xps", "XPS/testcard.xps", "EPUB/testcard.epub", "FB2/testcard.fb2", "MOBI/testcard.mobi", "CBZ/testcard.cbz", "CBZ/testcard.cbt"];
	for (const signal of signals) {
		it('should draw ' + signal + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libmupdf_1",
				TS + signal,
				TS + "out/libmupdf/" + signal.split("/")[1].replace(".", "-") + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	}
});
