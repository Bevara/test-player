describe('#dxf', () => {
	// The signals come from test_signals/tools/gen_dxf_samples.py.
	//
	// The lines, surfaces and colours were compared with those of ezdxf on these
	// drawings and on 546 public ones (its own and those of LibreDWG): the same,
	// but for what one of the two leaves out (ezdxf outlines clipped blocks, and
	// gives the lines of dimensions another colour; it does not draw
	// the graphics that surfaces carry). The texts were compared by eye.
	//
	// The references are the pipeline outputs, and are the same as those of a
	// native build. The text and binary forms of the flange give one picture.
	const cases = [
		['plan-r2018', 'plan-r2018', 'a plan with blocks, hatches and dimensions, release 2018', SOLVER_MINIMAL],
		['flange-r12', 'flange-r12', 'a machine part, release 12', SOLVER_MINIMAL],
		['flange-binary', 'flange-r12', 'the same in the binary form', SOLVER_MINIMAL],
		['entities-r2010', 'entities-r2010', 'one of each entity', SOLVER_MINIMAL],
		['sheet-r2000', 'sheet-r2000', 'a sheet of paper, the model being empty', SOLVER_MINIMAL],
		['entities-r2010', 'entities-r2010', 'one of each entity, with the full solver', SOLVER],
	];

	cases.forEach(([signal, ref, label, solver]) => {
		it('should draw DXF, ' + label + ', to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				"dxf_1",
				TS + "DXF/" + signal + ".dxf",
				TS + "out/dxf/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
