describe('#meshcloud', () => {
	// Clouds of points of the Point Cloud Library (PCD) and of Leica (PTX, PTS), that
	// mesh3d draws.
	//
	// Signals: test_signals/tools/gen_mesh3d_more_samples.py.
	//
	// Verification: the points and colours are those that Open3D reads, for six files
	// of the Point Cloud Library and what Open3D writes from them as text, binary and
	// compressed. The knot is one cloud in five files, that have one reference.
	//
	// References are the pipeline output, looked at.
	const files = [
		['knot_ascii.pcd', 'knot', 'a cloud from a PCD file, as text'],
		['knot_binary.pcd', 'knot', 'a cloud from a PCD file, binary'],
		['knot_packed.pcd', 'knot', 'a cloud from a PCD file, compressed'],
		['knot.pts', 'knot', 'a cloud from a PTS file'],
		['knot.ptx', 'knot', 'the two scans of a PTX file, in their places'],
		['camera.pcd', 'camera', 'the grid of a depth camera, the right way up'],
		['table.pcd', 'table', 'a laser scan in greys, by the light sent back'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshcloud_1;mesh3d_1',
				TS + 'MESH3D/' + file,
				TS + 'out/meshcloud/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
