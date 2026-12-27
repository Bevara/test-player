describe('#libqoi', () => {
	// Pixel comparison (create_pixel_test), PNG not being reproducible byte for
	// byte. The references are what the chain gives, once found identical to
	// ffmpeg's qoi decoder on the three colours of every pixel.
	//
	// The filter always gives RGB: transparency is left out, and what comes out
	// is the colour that the file holds, even under a transparent pixel.
	const pictures = {
		'kodim23': 'a photograph, RGB',
		'testcard_rgba': 'RGBA, 14584 pixels partly or fully transparent',
		'qoi_logo': 'RGBA, mostly transparent'
	};
	for (const name of Object.keys(pictures)) {
		it('should decode ' + name + '.qoi (' + pictures[name] + ')', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"libqoi_1",
				TS + "qoi/" + name + ".qoi",
				TS + "out/libqoi/" + name + ".png",
				done,
				"rgb"
			);
		}).timeout(30000);
	}
});
