describe('#libcdr', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The filter draws the first page of a CorelDRAW document on white, at 150
	// dpi: 200 x 140 mm here, 1182 x 828 pixels.
	//
	// Where the signals come from: CDR/testcard* are written by
	// test_signals/tools/gen_cdr_samples.py, from scratch, and are public
	// domain. The same card as a CorelDRAW 9 file (RIFF), a CorelDRAW X4 file
	// (ZIP, longer records, UTF-16 texts) and, without texts, pictures and
	// patterns, an exchange file (CMX, 16-bit coordinates).
	//
	// What was checked:
	// - the generated files, with UniConvertor's readers (sK1 project), which
	//   share no code with libcdr: page, positions, matrices, sizes, colours,
	//   lines, dashes and fonts of version 9 and every table and instruction
	//   of the CMX file are those that were written. It does not read X4;
	// - real documents, with the previews that CorelDRAW stored in them
	//   (test_signals/tools/check_cdr_previews.py): 151 files of versions 1, 2
	//   and 11. Their mean similarity is 0.977, and what is left is the
	//   previews' own dithering and lines thinner than their pixels;
	// - the module, with the same code built natively: the same pixels on 152
	//   real documents and the CMX file, and differences of up to 2 levels in
	//   the card's resized photographs. Both solvers give the same.
	// Not checked, for want of a real file: the direction in which the angles
	// of an open ellipse turn (the card's slice is symmetrical on purpose).
	for (const name of ["testcard-v9.cdr", "testcard-x4.cdr", "testcard.cmx"]) {
		it('should draw ' + name + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libcdr_1",
				TS + "CDR/" + name,
				TS + "out/libcdr/" + name.replace(/\.\w+$/, "") + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	}
});
