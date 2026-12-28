describe('#dwg', () => {
	// The plan and the entities are those of dxf.js, written as DWG by dxf2dwg of
	// LibreDWG 0.15, which loses the transparency and the clips. The others are
	// the test files of LibreDWG: one drawing, saved in each release of AutoCAD.
	//
	// The reader was compared with the conversion of LibreDWG on 134 drawings of
	// all the releases: the same objects, places, texts and colours, and the same
	// pictures to the pixel, but for the helices, to which LibreDWG adds a point.
	//
	// The references are the pipeline outputs, and are the same as those of a
	// native build.
	const cases = [
		['plan-r2000', 'plan-r2000', 'a plan with blocks, hatches and dimensions', SOLVER_MINIMAL],
		['entities-r2000', 'entities-r2000', 'one of each entity', SOLVER_MINIMAL],
		['leader-r14', 'leader-r14', 'release 14', SOLVER_MINIMAL],
		['leader-2000', 'leader-r14', 'release 2000', SOLVER_MINIMAL],
		['leader-2004', 'leader-2004', 'release 2004, compressed', SOLVER_MINIMAL],
		['leader-2007', 'leader-2004', 'release 2007, compressed in another way', SOLVER_MINIMAL],
		['leader-2010', 'leader-2010', 'release 2010', SOLVER_MINIMAL],
		['leader-2013', 'leader-2004', 'release 2013', SOLVER_MINIMAL],
		['leader-2018', 'leader-2004', 'release 2018', SOLVER_MINIMAL],
		['plan-r2000', 'plan-r2000', 'a plan, with the full solver', SOLVER],
	];

	cases.forEach(([signal, ref, label, solver]) => {
		it('should draw DWG, ' + label + ', to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				"dwg_1;dxf_1",
				TS + "DWG/" + signal + ".dwg",
				TS + "out/dwg/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
