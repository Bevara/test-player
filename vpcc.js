// V-PCC (ISO/IEC 23090-5), decoded by the vpcc filter into a PLY file that mesh3d
// draws. The signals are made by test_signals/tools/gen_vpcc_samples.py with MPEG's
// test model TMC2 (release 28.0), from a cloud of our own, a knot in colours.
//
// The references do not come from the filter: they are the clouds that the test
// model itself decodes, drawn by mesh3d. The filter gives the same points, in the
// same order and with the same colours, so that the pictures are equal, pixel for
// pixel. The reference of the lossless one is its source: the test model misplaces
// 223 of the points that the auxiliary videos carry, and recolours 13,000 of them.
describe('vpcc', () => {
	const cases = [
		['knot_smoothed', 'two maps, positions and colours smoothed'],
		['knot_synthesis', 'the occupancy synthesized'],
		['knot_local', 'one map, reconstructed locally'],
		['knot_interleaved', 'two maps in one picture'],
		['knot_tiles', 'three tiles'],
		['knot_lossless', 'raw points in auxiliary videos, without loss'],
		['knot_sequence', 'the first cloud of a sequence'],
	];

	cases.forEach(([signal, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"vpcc_1;libde265_1;mesh3d_1",
				TS + "VPCC/" + signal + ".vpcc",
				TS + "out/vpcc/" + signal + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});

	// The same clouds as scenes, turned by hand in a canvas. The references are
	// pictures of the canvas (mm_solver_1.0.12, Chrome on macOS) in which mesh3d is
	// given the test model's clouds. GPUs differ, hence a PSNR, low because the points are one
	// pixel wide and some fall on the next pixel (see gpcc.js).
	const scenes = [
		['knot_smoothed', 'a smoothed cloud'],
		['knot_tiles', 'a cloud in three tiles'],
	];

	scenes.forEach(([signal, label]) => {
		it('should compose ' + label + ' into a canvas', function (done) {
			create_canvas_view_test(this, SOLVER, "vpcc_1;libde265_1;mesh3d_1", TS + "VPCC/" + signal + ".vpcc", TS + "out/vpcc/" + signal + "_canvas.png", 24, done);
		}).timeout(60000);
	});
});
