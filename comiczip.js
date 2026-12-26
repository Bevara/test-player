describe('#comiczip', () => {
	// Comic books in ZIP and TAR archives. The filter hands the first page over as
	// it is stored, so each test names the decoder of its pictures. testcard.cbt
	// comes from test_signals/tools/gen_document_samples.py; testcard.cbz is older.
	// The references were captured from this pipeline.
	//
	// What was checked:
	// - the page extracted is byte for byte what Python's zipfile extracts, on
	//   these and on three scanned magazines; same with TAR archives of long names;
	// - the pictures against libmupdf, which read these files before: the same for
	//   PNG, at most 4 levels apart for JPEG, whose decoder is another one;
	// - 240,000 damaged archives under AddressSanitizer and
	//   UndefinedBehaviorSanitizer: no fault.
	it('should show the first page of a ZIP comic book (JPEG pages) with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"comiczip_1;libjpeg_1",
			TS + "CBZ/testcard.cbz",
			TS + "out/comiczip/testcard-cbz.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should show the first page of a TAR comic book (PNG pages) with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"comiczip_1;libpng_1",
			TS + "CBZ/testcard.cbt",
			TS + "out/comiczip/testcard-cbt.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// a ZIP archive called .cbr: libarchive sees what it is and passes it on
	it('should show a ZIP comic book that has the name of a RAR one', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"libarchive_1;comiczip_1;libjpeg_1",
			TS + "CBR/testcard-zip.cbr",
			TS + "out/comiczip/testcard-cbz.png",
			done,
			"rgb"
		);
	}).timeout(60000);
});
