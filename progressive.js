describe('#progressive', () => {
	// Progressive playback (<video ... progressive>) feeds the element through
	// Media Source Extensions: the dasher writes one fragmented-mp4 segment per
	// second and each is appended to a single SourceBuffer holding both tracks.
	// MSE cannot take the source audio as it is, so with libopusenc_1 in
	// "with" UVideo.ts asks for "c=opus" and the sound is re-encoded.
	//
	// What these tests guard against. An encopus that copied the input pid's
	// timescale (1000 for FLV, 22050 for a Smacker file) while counting its
	// timestamps in 48 kHz samples wrote an init segment whose audio track
	// said mdhd timescale 1000, then a tfdt of 48000 per second of sound: each
	// 20 ms Opus frame lasted 0.96 s. The video was right, so the buffered
	// ranges - the intersection of both tracks - came out as
	// [0,1] [48,49] [96,97] [144,144.98] for the 4 s AAC 44.1 kHz testcard and
	// the duration as 145 s. A 48 kHz source never showed it, since its input
	// timescale already was 48000. Seen on 2026-12-09 with a build/dist
	// libopusenc_1.wasm older than the fix in filters/libopusenc (output
	// timescale set to 48 kHz whatever the input's, commit c1bccdc); the whole-
	// file path through mp4mx was unaffected.
	//
	// What is checked, once the stream has ended: no fallback to whole-file
	// decoding, one buffered range starting at 0, and its end and the
	// element's duration within a frame or two of the source's length.
	// Expected lengths, measured in Chrome with the fixed encoder: 4.023 s for
	// the testcard (100 frames at 25 fps, 174 AAC frames), 46.66 s for the
	// ocean sample (1116 frames, 1944 MP3 frames at 48 kHz).

	/* Resolves when the MediaSource attached to el is ended. setupProgressive
	 * (UniversalFns.ts) keeps its MediaSource private, so the call is caught
	 * on the prototype; every MediaSource of the page goes through it, which
	 * is why the element's own src is compared. */
	function whenStreamEnds(el, timeoutMs) {
		return new Promise((resolve, reject) => {
			const original = MediaSource.prototype.endOfStream;
			let timer = null;
			const restore = () => {
				MediaSource.prototype.endOfStream = original;
				if (timer) clearTimeout(timer);
			};
			MediaSource.prototype.endOfStream = function (...args) {
				const result = original.apply(this, args);
				// the duration is updated synchronously by endOfStream
				if (this.readyState === 'ended' && el.buffered.length) {
					restore();
					resolve();
				}
				return result;
			};
			el.addEventListener('progressivefallback', (e) => {
				restore();
				reject(new Error('progressive playback fell back to whole-file decode: ' + (e.detail && e.detail.reason)));
			}, { once: true });
			timer = setTimeout(() => {
				restore();
				reject(new Error('the progressive stream did not end within ' + (timeoutMs / 1000) + ' s'));
			}, timeoutMs);
		});
	}

	function bufferedRanges(el) {
		const r = [];
		for (let i = 0; i < el.buffered.length; i++) r.push('[' + el.buffered.start(i).toFixed(3) + ', ' + el.buffered.end(i).toFixed(3) + ']');
		return r.join(' ');
	}

	function create_progressive_test(with_attribute, test_file, expectedDuration, tolerance, timeoutMs, done) {
		const el = document.createElement('video', { "is": "universal-video_1" });
		el.setAttribute("src", test_file);
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", with_attribute);
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		el.setAttribute("progressive", "");
		el.muted = true;

		const ended = whenStreamEnds(el, timeoutMs);
		document.body.appendChild(el);

		const finish = (err) => {
			if (el.parentNode) el.parentNode.removeChild(el);
			done(err);
		};

		ended.then(() => {
			const ranges = bufferedRanges(el);
			if (el.buffered.length !== 1) {
				return finish(new Error('Regression: ' + el.buffered.length + ' buffered ranges instead of one contiguous one: ' + ranges + ', duration ' + el.duration));
			}
			const start = el.buffered.start(0), end = el.buffered.end(0);
			if (start > 0.1) {
				return finish(new Error('Regression: the buffered range starts at ' + start + ' s, not 0: ' + ranges));
			}
			if (Math.abs(end - expectedDuration) > tolerance) {
				return finish(new Error('Regression: buffered up to ' + end + ' s, expected ' + expectedDuration + ' s (+/- ' + tolerance + '): ' + ranges));
			}
			if (Math.abs(el.duration - expectedDuration) > tolerance) {
				return finish(new Error('Regression: duration ' + el.duration + ' s, expected ' + expectedDuration + ' s (+/- ' + tolerance + ')'));
			}
			finish();
		}).catch(finish);
	}

	/* UVideo.ts checks this same mime type and decodes the whole file
	 * without a word when it is refused - a Chromium built without H.264
	 * would then just time out here. */
	const MSE_MIME = 'video/mp4; codecs="avc1.640028,opus"';
	function skipWithoutMse(test) {
		if (!("MediaSource" in window) || !MediaSource.isTypeSupported(MSE_MIME)) test.skip();
	}

	it('should stream testcard_avc_aac.flv (AAC 44.1 kHz -> Opus 48 kHz) as one contiguous range', function (done) {
		skipWithoutMse(this);
		create_progressive_test(
			"flvdmx_1;h264bsd_1;libfaad_1;mp4mx_1;libx264_1;libopusenc_1",
			TS + "FLV/testcard_avc_aac.flv",
			4.023, 0.1, 110000,
			done
		);
	}).timeout(120000);

	// Control: a source already at 48 kHz, which was right even with the old
	// encoder - if this one fails too, the fault is not the audio timescale.
	it('should stream sample_960x400_ocean_with_audio.flv (MP3 48 kHz -> Opus) as one contiguous range', function (done) {
		skipWithoutMse(this);
		create_progressive_test(
			"flvdmx_1;ffmpeg-h26x_1;mp4mx_1;libx264_1;libmad_1;libopusenc_1",
			TS + "FLV/sample_960x400_ocean_with_audio.flv",
			46.66, 0.1, 230000,
			done
		);
	}).timeout(240000);

	// An MP4 whose video, AV2, the browser cannot read while it reads the sound:
	// both tracks are converted, and the pictures, stored out of display order,
	// must still make one range from 0.
	it('should stream bbb_640x360_30fps.mp4 (AV2 and Opus) as one contiguous range', function (done) {
		skipWithoutMse(this);
		create_progressive_test(
			"isobmff_1;libdav2d_1;mp4mx_1;libx264_1;libopus_1;libopusenc_1",
			TS + "AV2/bbb_640x360_30fps.mp4",
			9.6, 0.1, 110000,
			done
		);
	}).timeout(120000);

	// Several progressive tags at once. They run in the page's own thread, so
	// each one starts its own instance of the solver from the same factory,
	// libgpac. The downloader kept its fetch registry on that factory: every
	// instance looked its fetchers up by a session pointer that only means
	// something in its own heap - instances that allocate alike get the same
	// pointers - and the HTTP replies were handed to whichever instance had set
	// the registry up first. On the Smacker demo page with three clips (2026-12-09,
	// mm_solver_1.0.8), two loads in three ended with a clip aborting on
	// "memory access out of bounds" or on "No data received from fetch for
	// 5000 ms with an idle session", then firing progressivefallback with
	// "the session ended without a segment". Fixed in downloader_emscripten.c
	// (registry on Module, the instance) and solver/gpac.c.
	//
	// What is checked: no fallback, and each clip ends with one range [0, 2].
	// whenStreamEnds above patches the prototype for a single element; with
	// three running together each element is matched to its own MediaSource
	// through the object URL setupProgressive gives it.
	it('should stream three Smacker clips at once, each on its own', function (done) {
		skipWithoutMse(this);
		const files = ['testcard_smk2.smk', 'testcard_smk4_interlace.smk', 'testcard_smk4_double.smk'];
		const sources = new Map();
		const createObjectURL = URL.createObjectURL;
		URL.createObjectURL = function (obj) {
			const url = createObjectURL.call(URL, obj);
			if (obj instanceof MediaSource) sources.set(url, obj);
			return url;
		};
		const els = [];
		let finished = false;
		const finish = (err) => {
			if (finished) return;
			finished = true;
			URL.createObjectURL = createObjectURL;
			els.forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
			done(err);
		};
		const timer = setTimeout(() => finish(new Error('the three progressive streams did not all end within 100 s')), 100000);

		const ends = files.map(file => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "SMK/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "libsmacker_1;rgbyuv_1;mp4mx_1;libx264_1;libopusenc_1");
			el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
			el.setAttribute("progressive", "");
			el.muted = true;
			els.push(el);
			return new Promise((resolve, reject) => {
				el.addEventListener('progressivefallback', (e) => {
					reject(new Error(file + ': progressive playback fell back to whole-file decode: ' + (e.detail && e.detail.reason)));
				}, { once: true });
				const poll = setInterval(() => {
					if (finished) return clearInterval(poll);
					const ms = sources.get(el.src);
					if (ms && ms.readyState === 'ended') {
						clearInterval(poll);
						resolve(el);
					}
				}, 100);
			});
		});
		els.forEach(el => document.body.appendChild(el));

		Promise.all(ends).then(() => {
			clearTimeout(timer);
			for (let i = 0; i < els.length; i++) {
				const el = els[i];
				const ranges = bufferedRanges(el);
				if (el.buffered.length !== 1 || el.buffered.start(0) > 0.1 || Math.abs(el.buffered.end(0) - 2) > 0.1) {
					return finish(new Error('Regression: ' + files[i] + ' buffered ' + ranges + ', expected one range [0, 2]'));
				}
			}
			finish();
		}).catch(err => { clearTimeout(timer); finish(err); });
	}).timeout(110000);
});
