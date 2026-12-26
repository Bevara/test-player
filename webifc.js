// Building models of IFC (ISO 16739), turned by the webifc filter into a binary
// glTF file that mesh3d draws. house.ifc is ours (test_signals/tools/
// gen_ifc_samples.py): walls with their openings cut out, a gable cut by two
// half spaces, round columns, a hollow pipe, glass. bridge.ifc and terrain.ifc
// are buildingSMART's own samples (CC BY 4.0), made of faces.
//
// The references are the output of the filter. The geometry was checked against
// another implementation, IfcOpenShell 0.9.0, on 26 models: the same products,
// the same box to 0.1 mm, the same areas and volumes to 1 in 10,000 (circles are
// not cut in the same number of sides).
describe('webifc', () => {
	const cases = [
		['house', 'a house of extruded and cut solids (IFC4)'],
		['bridge', 'bridges made of faces (IFC2x3)'],
		['terrain', 'a terrain (IFC4x3)'],
	];

	cases.forEach(([signal, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"webifc_1;meshgltf_1;mesh3d_1",
				TS + "IFC/" + signal + ".ifc",
				TS + "out/webifc/" + signal + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});

	// The same models as scenes, turned by hand in a canvas. The references are
	// pictures of the canvas (mm_solver_1.0.12, Chrome on macOS); GPUs differ,
	// hence a PSNR.
	[['house', 'the house'], ['terrain', 'the terrain']].forEach(([signal, label]) => {
		it('should compose ' + label + ' into a canvas', function (done) {
			create_canvas_view_test(this, SOLVER, "webifc_1;meshgltf_1;mesh3d_1", TS + "IFC/" + signal + ".ifc", TS + "out/webifc/" + signal + "_canvas.png", 28, done);
		}).timeout(60000);
	});
});
