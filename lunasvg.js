describe('#lunasvg', () => {
	// testcard.svg was written for these tests: gradients, pattern, mask, clip
	// path, marker, dashes, use, a style sheet, an entity, the background of the
	// root element and text in the three families; testcard.svgz and
	// testcard_utf16.svg are the same one, gzipped and in UTF-16. icon24.svg
	// asks for 24 pixels and is drawn 1024 wide.
	//
	// The drawings were compared with those of Chrome at the same size: of the
	// 204 of SVG/, 160 have less than 0.5 % of pixels that differ visibly. The
	// others have filters, scripts, other fonts, links to other files, or no
	// size of their own, for which Chrome takes 300 x 150 and lunasvg what the
	// drawing covers. None of those is used here.
	//
	// The references are the pipeline outputs, the same, pixel for pixel, as
	// those of the filter's code built natively.
	const cases = [
		['testcard.svg', 'testcard', 'a test card'],
		['testcard.svgz', 'testcard', 'the test card in SVGZ'],
		['testcard_utf16.svg', 'testcard', 'the test card in UTF-16'],
		['icon24.svg', 'icon24', 'an icon, enlarged'],
		['tiger.svg', 'tiger', 'the tiger'],
		['car.svg', 'car', 'a drawing with many gradients'],
		['preserveAspectRatio.svg', 'preserveAspectRatio', 'nested viewports and entities'],
		['shapes-polygon-01-t.svg', 'shapes-polygon-01-t', 'polygons of the W3C suite'],
		['lineargradient1.svg', 'lineargradient1', 'a linear gradient'],
	];

	cases.forEach(([signal, ref, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"lunasvg_1",
				TS + "SVG/" + signal,
				TS + "out/lunasvg/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
