describe('#meshdae', () => {
	// COLLADA scenes, that mesh3d draws.
	//
	// Signals: test_signals/tools/gen_mesh3d_more_samples.py.
	//
	// Verification: same number of triangles, same area and same place as trimesh
	// (pycollada) on 21 files of assimp and trimesh. ConcavePolygon.dae of assimp is
	// smaller here: the triangles of trimesh go out of its polygon.
	//
	// References are the pipeline output, looked at.
	const files = [
		['scene.dae', 'scene', 'the instances, shapes and materials of a scene'],
		['teapots.dae', 'teapots', 'a scene whose numbers have commas'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshdae_1;mesh3d_1',
				TS + 'MESH3D/' + file,
				TS + 'out/meshdae/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
