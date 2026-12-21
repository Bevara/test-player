describe('#bvr', () => {
	// A .bvr container is a zip whose meta.json names the solver ("core"),
	// the source and the decoders, all held in the archive. The tags hand
	// each file to the solver as a blob: URL, and two things went wrong with
	// that, in Chrome and WebKit alike:
	//   - the full solver's loader gave the blob: URL to GPAC's httpin, which
	//     reads http(s) only: 'Failed to load filter for "blob:...": Feature
	//     Not Supported', so no .bvr played on it, every video included. The
	//     tags now ask the loader to read the source itself ("preload").
	//   - a blob: URL ends with a UUID, which the loader took for the file
	//     name: GPAC saw no extension, and a filter that recognises its input
	//     by extension alone found nothing ("Filters not connected"). The tags
	//     now append "#/<file name>", which fetch() does not send. The
	//     minimal solver 1.0.2 drops the fragment, 1.0.3 reads it: the
	//     minimal container holds 1.0.3.
	// The canvas tag also sent the archive itself instead of its source.
	//
	// GIF and WavPack are the formats chosen because their filters have no
	// probe_data: they decode only under their own name. Each container
	// wraps a signal that already has a reference (libgif.js,
	// libwavpack.js), so the output must be the same as without it. They
	// come from test_signals/tools/gen_bvr_samples.sh, which documents what
	// each holds.
	//
	// Not published at the time of writing: run with run_test.mjs --local.
	//
	// The image, video and canvas cases use the solver in the archive, as a
	// page does; the audio case names the build's solver with "using", which
	// takes precedence over the archive's, so that the loader under test is
	// the current one as well.

	it('should decode a GIF from a .bvr on the full solver', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			null,
			null,
			TS + "BVR/testcard_256colors_gif_full.bvr",
			TS + "out/libgif/testcard_256colors.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode a GIF from a .bvr on the minimal solver', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			null,
			null,
			TS + "BVR/testcard_256colors_gif_minimal.bvr",
			TS + "out/libgif/testcard_256colors.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode a WavPack file from a .bvr on the full solver with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER,
			null,
			TS + "BVR/ff-16b-2c-44100hz_wv_full.bvr",
			TS + "out/libwavpack/ff-16b-2c-44100hz.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);

	it('should decode an FLV from a .bvr to mp4', (done) => {
		create_structural_video_test(
			null,
			null,
			TS + "BVR/testcard_avc_aac_flv_full.bvr",
			done,
			['vide', 'soun'],
			100
		);
	}).timeout(60000);

	// The canvas draws through vout and hands nothing back: the session
	// ending with exit code 0 is what is checked (decodingPromise resolves
	// with null otherwise). The archive holds no AAC decoder, so the sound
	// is left out and the picture alone is shown, as with a plain URL.
	// vout draws with WebGL, which karma's ChromeHeadless does not offer
	// (it starts Chrome with --disable-gpu: "Cannot read properties of
	// undefined (reading 'createProgram')"), so the case is skipped there.
	it('should play an FLV from a .bvr on a canvas', function (done) {
		const probe = document.createElement('canvas');
		if (!probe.getContext('webgl2') && !probe.getContext('webgl')) this.skip();
		const el = document.createElement('canvas', { "is": "universal-canvas_1" });
		el.setAttribute("data-url", TS + "BVR/testcard_avc_aac_flv_full.bvr");
		el.setAttribute("noloop", "");
		document.body.appendChild(el);
		const end = (err) => {
			if (el.parentNode) el.parentNode.removeChild(el);
			done(err);
		};
		el.decodingPromise
			.then(src => end(src ? undefined : new Error('the canvas session did not end with exit code 0')))
			.catch(err => end(err instanceof Error ? err : new Error(String(err))));
	}).timeout(60000);
});
