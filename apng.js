describe('#apng', () => {
	// APNG (animated PNG) through the apng filter: an unmodified libpng
	// decodes each frame, given to it as a PNG datastream of its own, and
	// filters/apng/apng_decode.c composites the frames on an RGBA canvas
	// following their dispose and blend operations. Output is RGB (alpha
	// dropped), one packet per frame, the whole canvas each time.
	//
	// Signals (test_signals/APNG, tools/gen_apng_samples.py):
	//  - testcard.apng: ffmpeg's apng muxer on testsrc, 320x180, 25 fps,
	//    50 frames - sub-rectangle frames in fdAT, dispose NONE, blend SOURCE;
	//  - testcard_ops.apng: Pillow's APNG writer, 320x180 RGBA, 24 frames
	//    over a default image that is not part of the animation, all six
	//    dispose / blend combinations, a disc with a partly transparent edge,
	//    delays of 40, 10, 250 and 333 ms (10 ms is shown 100 ms, as browsers
	//    do).
	//
	// What was checked (test_signals/tools/check_apng_samples.py):
	//  - testcard.apng: every frame identical, RGBA, to ffmpeg's and Pillow's
	//    decoders;
	//  - testcard_ops.apng: every frame within 0.5 of a floating-point
	//    compositor written from the specification (i.e. correctly rounded);
	//    ffmpeg agrees on the 20 frames that do not blend OVER onto a partly
	//    transparent canvas and is off on the other four (its integer blend
	//    truncates, and wraps 255 to 0 where its rounded alpha falls short);
	//    Pillow agrees on the 12 SOURCE frames, not on the OVER ones (it
	//    pastes with the source alpha as mask, which is not the OVER
	//    operator);
	//  - the 61 images of Philip Taylor's APNG test suite give what the suite
	//    expects, invalid files falling back to their default image, except
	//    the gAMA case (the player's PNG decoders do not apply gamma);
	//  - the core built for WebAssembly with the very libpng16.a of the filter
	//    gives the native bytes on all of the above.
	//
	// Image path: the first frame of the animation (not the hidden default
	// image of testcard_ops), captured from the chain - identical to the
	// native first frame.
	it('should decode testcard.apng to rgb (first frame) with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"apng_1",
			TS + "APNG/testcard.apng",
			TS + "out/apng/testcard.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	it('should decode testcard_ops.apng to rgb (first animation frame) with worker', (done) => {
		create_pixel_test(
			'img',
			'universal-img_1',
			"mm_solver_minimal_1.0.1",
			"apng_1",
			TS + "APNG/testcard_ops.apng",
			TS + "out/apng/testcard_ops.png",
			done,
			"rgb"
		);
	}).timeout(60000);

	// Video path: rgbyuv for x264 (UVideo.ts asks for ["c=avc"]), isobmff
	// for the mp4, hence SOLVER - the filter itself loads under every solver.
	// No byte reference (the mp4 carries a creation time): the H.264 track
	// must have the canvas size, every frame, and the frame delays of the
	// file, in ms. Measured on the captured mp4s: frame for frame against the
	// native decode, no offset, PSNR 25.3 dB (testcard) and 31.4 dB (ops) on
	// average, where 4:2:0 subsampling alone already costs 26.6 and 34.1 dB.
	const cases = [
		['testcard.apng', 320, 180, 50, Array(50).fill(40)],
		['testcard_ops.apng', 320, 180, 24,
			[40, 40, 40, 40, 40, 100, 40, 40, 40, 40, 40, 250, 40, 40, 40, 40, 40, 333, 40, 40, 40, 40, 40, 40]],
	];

	function u32(b, o) {
		return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
	}

	function type(b, o) {
		return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
	}

	function boxes(b, start, end) {
		const out = [];
		for (let o = start; o + 8 <= end;) {
			const size = u32(b, o);
			if (size < 8 || o + size > end) break;
			out.push({ type: type(b, o + 4), start: o, end: o + size });
			o += size;
		}
		return out;
	}

	function child(b, box, name) {
		return boxes(b, box.start + 8, box.end).find(x => x.type === name);
	}

	// The video track: sample entry, width/height, sample count, and the
	// sample durations in ms (from stts and the mdhd timescale).
	function videoTrack(b) {
		const moov = boxes(b, 0, b.length).find(x => x.type === 'moov');
		if (!moov) return null;
		for (const trak of boxes(b, moov.start + 8, moov.end).filter(x => x.type === 'trak')) {
			const mdia = child(b, trak, 'mdia');
			const hdlr = mdia && child(b, mdia, 'hdlr');
			if (!hdlr || type(b, hdlr.start + 16) !== 'vide') continue;
			const mdhd = child(b, mdia, 'mdhd');
			const timescale = b[mdhd.start + 8] === 1 ? u32(b, mdhd.start + 28) : u32(b, mdhd.start + 20);
			const stbl = child(b, child(b, mdia, 'minf'), 'stbl');
			const stsd = child(b, stbl, 'stsd');
			const stsz = child(b, stbl, 'stsz');
			const stts = child(b, stbl, 'stts');
			const o = stsd.start + 16 + 8 + 24;
			const durations = [];
			for (let i = 0, n = u32(b, stts.start + 12); i < n; i++) {
				const count = u32(b, stts.start + 16 + 8 * i), delta = u32(b, stts.start + 20 + 8 * i);
				for (let k = 0; k < count; k++) durations.push(Math.round(delta * 1000 / timescale));
			}
			return {
				entry: type(b, stsd.start + 20),
				width: (b[o] << 8) | b[o + 1],
				height: (b[o + 2] << 8) | b[o + 3],
				samples: u32(b, stsz.start + 16),
				durations,
			};
		}
		return null;
	}

	cases.forEach(([file, width, height, frames, delays]) => {
		it('should decode ' + file + ' to H.264 in mp4 with its frame delays with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "APNG/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "apng_1;rgbyuv_1;isobmff_1;libx264_1");
			el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
			el.setAttribute("test", "");
			document.body.appendChild(el);

			el.decodingPromise
				.then(src => fetch(src))
				.then(resp => resp.arrayBuffer())
				.then(buf => {
					if (el.parentNode) el.parentNode.removeChild(el);
					const v = videoTrack(new Uint8Array(buf));
					if (!v) {
						done(new Error("Regression: no video track (hdlr 'vide') found in the output mp4"));
						return;
					}
					if (v.entry !== 'avc1') {
						done(new Error("Regression: video sample entry is '" + v.entry + "', avc1 expected - x264 left out"));
						return;
					}
					if (v.width !== width || v.height !== height) {
						done(new Error("Regression: video is " + v.width + "x" + v.height + ", " + width + "x" + height + " expected"));
						return;
					}
					if (v.samples !== frames) {
						done(new Error("Regression: " + v.samples + " video frames in the output, " + frames + " expected"));
						return;
					}
					// the last sample's duration is the muxer's choice: compare the others
					const got = v.durations.slice(0, frames - 1).join(','), want = delays.slice(0, frames - 1).join(',');
					if (got !== want) {
						done(new Error("Regression: frame durations (ms) are " + got + ", " + want + " expected"));
						return;
					}
					done();
				})
				.catch(err => {
					if (el.parentNode) el.parentNode.removeChild(el);
					done(err);
				});
		}).timeout(180000);
	});
});
