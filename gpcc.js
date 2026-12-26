// G-PCC (ISO/IEC 23090-9), decoded by the gpcc filter into a PLY file that
// mesh3d draws. The signals are made by test_signals/tools/gen_gpcc_samples.py
// with MPEG's test model TMC13 (release 23.0-rc2), from clouds of our own: a
// knot in colours and a street as a spinning laser sees it.
//
// The references do not come from the filter: they are the clouds that the test
// model itself decodes, drawn by mesh3d. The filter gives the same points, in
// the same order and with the same colours, so that the pictures are equal, pixel
// for pixel. The reflectance is the exception: the test model writes its value,
// and the generator turns it into greys by the filter's rule, on its own.
describe('gpcc', () => {
	const cases = [
		['knot_octree_raht', 'octree, colours by RAHT'],
		['knot_octree_predicting', 'octree, colours by prediction'],
		['knot_octree_lifting', 'octree, colours by lifting'],
		['knot_trisoup', 'triangle soup'],
		['knot_geometry', 'geometry alone'],
		['street_predictive', 'predictive geometry, angular mode, reflectance'],
		['street_octree', 'octree, reflectance'],
		['knot_sequence', 'the first cloud of a sequence'],
	];

	cases.forEach(([signal, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"gpcc_1;mesh3d_1",
				TS + "GPCC/" + signal + ".gpcc",
				TS + "out/gpcc/" + signal + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});

	// The same clouds as scenes, turned by hand in a canvas. The references are
	// pictures of the canvas (mm_solver_1.0.12, Chrome on macOS) in which mesh3d
	// is given the test model's own clouds. GPUs differ, hence a PSNR.
	// The points are one pixel wide, and Chrome's software renderer rounds some of
	// them to the next pixel: 26.1 and 26.2 dB for the knots. The whole picture moved
	// by one pixel would give 12 dB.
	const scenes = [
		['knot_octree_raht', 'an octree'],
		['knot_trisoup', 'a triangle soup'],
		['street_predictive', 'a laser survey'],
	];

	scenes.forEach(([signal, label]) => {
		it('should compose ' + label + ' into a canvas', function (done) {
			create_canvas_view_test(this, SOLVER, "gpcc_1;mesh3d_1", TS + "GPCC/" + signal + ".gpcc", TS + "out/gpcc/" + signal + "_canvas.png", 24, done);
		}).timeout(60000);
	});
});
