describe('#embroidery', () => {
	// The designs of embroidery machines, drawn stitch by stitch.
	//
	// Signals: test_signals/tools/gen_embroidery_samples.py, the same flower in each
	// format that pyembroidery writes. DST, U01 and EXP have no colours of their own.
	//
	// Verification: places and colours of every stitch are those of pyembroidery, on
	// 47 files in 11 formats (DSB, SEW and HUS too, that it only reads); 588,000
	// damaged files read without a fault.
	//
	// References are the pipeline output, looked at.
	const files = [
		['flower.pes', 'Brother PES version 6'],
		['flower_v1.pes', 'Brother PES version 1'],
		['flower.pec', 'Brother PEC'],
		['flower.dst', 'Tajima DST'],
		['flower.u01', 'Barudan U01'],
		['flower.exp', 'Melco EXP'],
		['flower.jef', 'Janome JEF'],
		['flower.vp3', 'Husqvarna Viking VP3'],
		['flower.xxx', 'Singer XXX'],
	];
	files.forEach(([file, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'embroidery_1',
				TS + 'EMBROIDERY/' + file,
				TS + 'out/embroidery/' + file.replace('.', '_') + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
