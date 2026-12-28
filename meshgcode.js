describe('#meshgcode', () => {
	// G-code, the paths of 3D printers and milling machines, that mesh3d draws.
	//
	// Signals: test_signals/tools/gen_gcode_samples.py.
	//
	// Verification: on eight files of Cura, PrusaSlicer and others, the places where
	// plastic comes out span the same box as with a second parser, to the width of a
	// thread; 667,000 damaged files read without a fault.
	//
	// References are the pipeline output, looked at.
	const files = [
		['vase.gcode', 'vase', 'what a 3D printer lays down'],
		['plate.cnc', 'plate', 'the path of a milling machine, with arcs and inches'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshgcode_1;mesh3d_1',
				TS + 'GCODE/' + file,
				TS + 'out/meshgcode/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
