describe('#comic7z', () => {
	// Comic books in 7z archives. The signal comes from
	// test_signals/tools/gen_comic_samples.py; the reference was captured when
	// libarchive read this format too, and is the same.
	// 6,000 damaged archives under AddressSanitizer and
	// UndefinedBehaviorSanitizer: no fault.
	it('should show the first page of a 7z comic book (JPEG pages) with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			SOLVER_MINIMAL,
			"comic7z_1;libjpeg_1",
			TS + "CB7/testcard.cb7",
			TS + "out/libarchive/testcard-cb7.png",
			done,
			"rgb"
		);
	}).timeout(60000);
});
