describe('#spacenames', () => {
	// A source whose file name contains a space. The minimal solver's loader
	// stores the source under the last segment of its URL, still
	// percent-encoded ("testcard%20256colors.gif"), and GPAC turns "%20" back
	// into a space when it opens it: no file of that name, no source filter,
	// and the session ended on "Filters not connected: fout" whatever the
	// decoder. The tags now hand the loader a fragment with a clean name
	// (sourceForSolver in webinterface/UniversalFns.ts).
	//
	// The signals are byte-for-byte copies of GIF/testcard_256colors.gif and
	// WV/ff-16b-2c-44100hz.wv, so the references are those of libgif.js and
	// libwavpack.js: the output must not depend on the name. Each is tried
	// with the space written as it is and as %20, which the tag resolves to
	// the same URL.
	for (const space of [' ', '%20']) {
		const label = space === ' ' ? 'a space' : '%20';

		it('should decode an image whose name has ' + label + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libgif_1",
				TS + "GIF/testcard" + space + "256colors.gif",
				TS + "out/libgif/testcard_256colors.png",
				done,
				"rgb"
			);
		}).timeout(30000);

		it('should decode an audio file whose name has ' + label + ' with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libwavpack_1",
				TS + "WV/ff" + space + "16b" + space + "2c" + space + "44100hz.wv",
				TS + "out/libwavpack/ff-16b-2c-44100hz.wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(30000);
	}
});
