// Subtitles, turned by the subtitles filter into the WebVTT file that a browser
// shows over a video: <track is="universal-track_1">. The signals are ours
// (test_signals/tools/gen_subtitle_samples.py): the same five subtitles in each
// format - italics, colours, one at the top, accents, "<" and "&" - and as the
// text track of an MP4 film.
//
// The references are the output of the filter. The reading was checked against two
// other implementations: ttconv 1.x (TTML, EBU STL, SCC, SubRip), on its own 70 test
// files, and ffmpeg 9.1 (SubRip, SubStation Alpha).
describe('subtitles', () => {
	// text and times, that every format must give; SCC counts in pictures of 1/29.97 s
	const EXPECTED = [
		[1, 2.6, "Where does the light come from?"],
		[3, 5, "From the sea,\nevery morning."],
		[5.6, 7.6, "À l'ouest, ça s'éteint déjà."],
		[8, 9.6, "It costs < £5 & is free\nfor children under 12."],
		[10, 11.6, "♪ La, la, la... ♪"],
	];

	function add_track(source, using, with_attribute, worker) {
		const video = document.createElement("video");
		const track = document.createElement("track", { is: 'universal-track_1' });
		track.setAttribute("src", source);
		track.setAttribute("using", using);
		track.setAttribute("with", with_attribute);
		track.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		// for a solver that this repository does not build
		if (using != SOLVER && using != SOLVER_MINIMAL) track.setAttribute("registry", "https://registry.bevara.ddns.net");
		if (worker) track.setAttribute("use-worker", "");
		track.default = true;
		video.appendChild(track);
		document.body.appendChild(video);
		return track;
	}

	function cues_of(track) {
		return new Promise((resolve, reject) => {
			const done = () => resolve(Array.from(track.track.cues));
			track.track.mode = "hidden";
			if (track.readyState == HTMLTrackElement.LOADED && track.track.cues.length) return done();
			track.addEventListener("load", done);
			track.addEventListener("error", () => reject(new Error("the browser refuses the WebVTT file")));
		});
	}

	async function check(source, reference, using, with_attribute, worker) {
		const track = add_track(source, using, with_attribute, worker);
		const url = await track.decodingPromise;
		const text = await (await fetch(url)).text();
		const expected = await (await fetch(TS + "out/subtitles/" + reference + ".vtt")).text();
		expect(text).to.equal(expected);

		const cues = await cues_of(track);
		expect(cues.length).to.equal(EXPECTED.length);
		cues.forEach((cue, i) => {
			expect(cue.startTime).to.be.closeTo(EXPECTED[i][0], 0.02);
			expect(cue.endTime).to.be.closeTo(EXPECTED[i][1], 0.02);
			expect(cue.getCueAsHTML().textContent).to.equal(EXPECTED[i][2]);
		});
		track.parentNode.remove();
	}

	[['srt', 'film.srt', 'SubRip'], ['ass', 'film.ass', 'SubStation Alpha'], ['ttml', 'film.ttml', 'TTML (IMSC)'],
		['stl', 'film.stl', 'EBU STL'], ['scc', 'film.scc', 'Scenarist SCC'], ['dcp', 'cinema.xml', 'digital cinema']].forEach(([reference, signal, label]) => {
		it('should show ' + label + ' subtitles with worker', () =>
			check(TS + "SUBTITLES/" + signal, reference, SOLVER_MINIMAL, "subtitles_1", true)).timeout(60000);
	});

	it('should show SubRip subtitles without worker', () =>
		check(TS + "SUBTITLES/film.srt", "srt", SOLVER_MINIMAL, "subtitles_1", false)).timeout(60000);

	// what the MP4 demultiplexer asks of the solver for tx3g is there since 1.0.18
	[['wvtt', SOLVER, 'WebVTT'], ['stpp', SOLVER, 'TTML'], ['tx3g', 'mm_solver_1.0.18', '3GPP']].forEach(([kind, solver, label]) => {
		it('should show the ' + label + ' text track of an MP4 film', () =>
			check(TS + "SUBTITLES/film_" + kind + ".mp4", kind, solver, "isobmff_1;subtitles_1", true)).timeout(60000);
	});

	it('should leave a WebVTT file to the browser', async () => {
		const track = add_track(TS + "SUBTITLES/film.vtt", SOLVER_MINIMAL, "subtitles_1", false);
		expect(await track.decodingPromise).to.equal(TS + "SUBTITLES/film.vtt");
		expect(track.native).to.equal(true);
		track.parentNode.remove();
	}).timeout(60000);

	it('should say that a file holds no subtitles', async () => {
		const track = add_track(TS + "IFC/house.ifc", SOLVER_MINIMAL, "subtitles_1", true);
		let error = null;
		await track.decodingPromise.catch(e => { error = e; });
		expect(error).to.be.an('error');
		track.parentNode.remove();
	}).timeout(60000);
});
