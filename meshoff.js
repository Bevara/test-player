describe('#meshoff', () => {
	// 3D models in OFF, the format of Geomview, that mesh3d draws.
	//
	// Signals: test_signals/tools/gen_mesh3d_more_samples.py.
	//
	// Verification: same triangles, area and place as trimesh on five files of trimesh
	// and assimp.
	//
	// References are the pipeline output, looked at.
	const files = [
		['knot_vertices.off', 'knot_vertices', 'a model with a colour per vertex'],
		['knot_faces.off', 'knot_faces', 'a model with a colour per face'],
		['concave.off', 'concave', 'a concave face'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshoff_1;mesh3d_1',
				TS + 'MESH3D/' + file,
				TS + 'out/meshoff/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
