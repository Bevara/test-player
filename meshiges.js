describe('#meshiges', () => {
	// 3D models in IGES, the older exchange format of mechanical design: meshiges writes
	// their surfaces as STEP, meshstep cuts them into triangles and mesh3d draws.
	//
	// Signals: test_signals/tools/gen_iges_samples.py, the models of the STEP signals
	// written with Open CASCADE.
	//
	// Verification: on the 87 IGES files of Open CASCADE's tests, FreeCAD and others, 81
	// give the area (1.2 %) and the place that Open CASCADE gives, or nothing to draw as it
	// does. Of the other six, its own triangles have our area on five, and it does not cut
	// the sixth (OCC26138_Torus) by its bounds. The two signals have nearly the pictures of the
	// same models in STEP. No fault on some 14,000 damaged files with the address and
	// undefined behaviour sanitizers.
	//
	// References are the pipeline output, looked at.
	const files = [
		['assembly.igs', 'assembly', 'trimmed surfaces with colours'],
		['vase.iges', 'vase', 'a solid with B-spline surfaces, in inches'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshiges_1;meshstep_1;mesh3d_1',
				TS + 'MESH3D/' + file,
				TS + 'out/meshiges/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
