describe('#verovio', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs (see create_pixel_test in test.js).
	//
	// The signals come from test_signals/tools/gen_musicxml_samples.py: music in
	// the public domain, or written for these files.
	//
	// The references are the pipeline's output (decode.mjs, mm_solver_minimal_1.0.1).
	// The SVG Verovio engraves on the way was compared with that of its official
	// Python package (6.5.0), and the picture with what resvg makes of that SVG:
	// see the README of the filter.
	const scores = [
		['melody.musicxml', 'melody', 'a melody, with a key, a time signature and accidentals'],
		['piano.musicxml', 'piano', 'a piano, two staves with chords and beams'],
		['song.musicxml', 'song', 'a song with two verses'],
		['study.musicxml', 'study', 'slurs, dynamics, hairpins, tuplets and ornaments'],
		['parts.musicxml', 'parts', 'five parts'],
		['long_march.musicxml', 'long_march', 'the first of eight pages'],
		['ah_vous_dirai_je.mei', 'ah_vous_dirai_je', 'MEI'],
		// the same scores in other clothes
		['song.mxl', 'song', 'the song in a package'],
		['parts.mxl', 'parts', 'the parts in a package without a mimetype'],
		['song.xml', 'song', 'the song in an .xml file, known by its first bytes'],
		['song_utf16.musicxml', 'song', 'the song in UTF-16'],
		['song_latin1.musicxml', 'song', 'the song in ISO-8859-1'],
		['song_timewise.musicxml', 'song', 'the song written measure by measure'],
	];

	const draw = ([signal, ref, label], solver) => {
		it('should draw ' + signal + ' (' + label + ') to rgb with ' + solver, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				solver,
				"verovio_1",
				TS + "MUSICXML/" + signal,
				TS + "out/verovio/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	};

	scores.forEach((score) => draw(score, SOLVER_MINIMAL));

	// The full solver reads through HTTP and goes by the first bytes.
	draw(scores[2], SOLVER);
	draw(scores[7], SOLVER);
	draw(scores[9], SOLVER);
});
