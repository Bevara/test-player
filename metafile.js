describe('#metafile', () => {
	// Drawings of Windows, WMF and EMF, written as SVG for lunasvg to draw.
	//
	// Signals: test_signals/tools/gen_metafile_samples.py, written record by record.
	//
	// Verification: about 330 files of the tests of libemf2svg, Apache POI and
	// LibreOffice were drawn and looked at, the EMF ones next to what libemf2svg makes of
	// them; the reference chart of libUEMF, which has every kind of record, is complete.
	//
	// References are the pipeline output, looked at.
	const files = [
		['equation.wmf', 'an equation, placeable WMF with the Symbol font'],
		['plan.wmf', 'a plan with hatches and a masked bitmap, WMF'],
		['chart.emf', 'a chart with a clip, gradients and transparency, EMF'],
		['signs.emf', 'transforms, regions, patterns and texts, EMF'],
	];
	files.forEach(([file, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'metafile_1;lunasvg_1',
				TS + 'METAFILE/' + file,
				TS + 'out/metafile/' + file.replace(/\..*/, '') + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
