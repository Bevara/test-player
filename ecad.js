describe('#ecad', () => {
	// The signals are described in test_signals/IMAGE_FORMATS.md; shapes.oas,
	// features.gbr and slots.drl come from test_signals/tools/gen_ecad_samples.py.
	//
	// Chips: the area and the box of every layer of every cell were compared with
	// KLayout on its 1,249 test files, and three of these pictures drawn again from
	// the polygons that it reads (tools/check_ecad_samples.py). Boards: compared with
	// gerbonara on about 590 public files, and with the pictures that tracespace and
	// gerbv keep with theirs.
	//
	// The references are the pipeline outputs, and are the same as those of a native
	// build, to one level for the largest chip.
	const cases = [
		['sky130_fd_sc_hd__dfxtp_1.gds', 'a cell of a chip, GDSII', SOLVER_MINIMAL],
		['gpio_logic_high.gds.gz', 'a compressed GDSII', SOLVER_MINIMAL],
		['housekeeping.oas', 'a block of a chip, OASIS', SOLVER_MINIMAL],
		['shapes.oas', 'one of each shape of OASIS', SOLVER_MINIMAL],
		['clockblock-F_Cu.gbr', 'the copper of a board, Gerber', SOLVER_MINIMAL],
		['clockblock-F_Mask.gbr', 'its solder mask', SOLVER_MINIMAL],
		['clockblock-F_SilkS.gbr', 'its legend', SOLVER_MINIMAL],
		['clockblock.drl', 'its holes, Excellon', SOLVER_MINIMAL],
		['features.gbr', 'macros, blocks, arcs and polarities', SOLVER_MINIMAL],
		['slots.drl', 'slots and milled lines', SOLVER_MINIMAL],
		['gpio_logic_high.gds.gz', 'a compressed GDSII, with the full solver', SOLVER],
		['features.gbr', 'macros, with the full solver', SOLVER],
	];

	cases.forEach(([signal, label, solver]) => {
		it('should draw ' + label + ', to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				"ecad_1",
				TS + "ECAD/" + signal,
				TS + "out/ecad/" + signal + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
