describe('#meshstep', () => {
	// 3D models in STEP, the exchange format of mechanical design, that mesh3d draws.
	//
	// Signals: test_signals/tools/gen_step_samples.py, made with Open CASCADE.
	//
	// Verification: on 285 files of FreeCAD, STEPcode, Open CASCADE and others, 281 have the
	// same area (1 %), volume (1.2 %) and place as Open CASCADE gives, and the other four
	// were looked at one by one. On 476 more, made to be awkward, 456 have the same area.
	// No fault on some 10,000 damaged files with the address and undefined behaviour
	// sanitizers.
	//
	// References are the pipeline output, looked at.
	const files = [
		['assembly.step', 'assembly', 'an assembly with colours, of which a part is placed four times'],
		['freeform.step', 'freeform', 'B-spline surfaces, in inches'],
		['tessellated.step', 'tessellated', 'a model of triangles only (AP242)'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshstep_1;mesh3d_1',
				TS + 'MESH3D/' + file,
				TS + 'out/meshstep/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
