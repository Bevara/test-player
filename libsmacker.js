describe('#libsmacker', () => {
	// Smacker (RAD Game Tools, .smk) through libsmacker. The filter takes the
	// whole file and works like a demuxer: it reads the header first, so its
	// pids carry the picture size when the graph is resolved, then gives one
	// frame per process call - RGB with the palette applied, Y-double and
	// Y-interlace expanded - and the first sound track as s16. The chain ends
	// in rgbyuv and x264 (UVideo.ts asks for ["c=avc"]); with no audio
	// encoder in "with", the sound goes into the mp4 as PCM ('ipcm'). SOLVER:
	// isobmff, the muxer, needs the full solver - the filter itself loads
	// under every solver.
	//
	// Signals (test_signals/SMK, tools/gen_smk_samples.py): no free Smacker
	// encoder exists and the .smk files on the web come from commercial games,
	// so they are written by a small encoder of our own, from libsmacker's
	// reading code: ffmpeg's testsrc2 quantised to 256 colours and two tone
	// sweeps.
	//  - SMK2 320x240, 50 frames at 25 fps, palette rewritten at frame 25
	//    with its skip / copy / set commands, 16-bit stereo DPCM at 22050 Hz;
	//  - SMK4 320x120 stored with Y-interlace (shown 320x240), 40 frames at
	//    20 fps (10 us field), double / half / full blocks, 8-bit mono raw PCM
	//    at 16000 Hz;
	//  - SMK4 320x120 stored with Y-double, 40 frames at 20 fps, 8-bit stereo
	//    DPCM at 44100 Hz.
	//
	// What was checked (test_signals/tools/check_smk_samples.py):
	//  - the decoding half (filters/libsmacker/smk_decode.c), built natively,
	//    gives exactly the encoder's own model and exactly what ffmpeg's
	//    Smacker decoders give, pictures and sound, on the three signals and on
	//    four RAD-encoded game files from samples.ffmpeg.org (not published),
	//    up to 640x480 and 787 frames; ffmpeg shows the stored lines where the
	//    filter expands Y-double / Y-interlace, and plays the ring frame (the
	//    loop-back delta) as one more frame - both accounted for;
	//  - built for WebAssembly, the same core gives the native bytes;
	//  - in the browser, each mp4 decodes to the very pictures that the native
	//    decode gives through rgbyuv's arithmetic and ffmpeg's libx264 with the
	//    player's settings, and its PCM is the native sound.
	// Here: an H.264 track of the shown size with every frame, and the sound
	// track with every sample.
	const cases = [
		['SMK2, DPCM 16-bit stereo, palette change', 'testcard_smk2.smk', 320, 240, 50, 44100],
		['SMK4, Y-interlace, raw 8-bit mono', 'testcard_smk4_interlace.smk', 320, 240, 40, 32000],
		['SMK4, Y-double, DPCM 8-bit stereo', 'testcard_smk4_double.smk', 320, 240, 40, 88200],
	];

	function u32(b, o) {
		return ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
	}

	function type(b, o) {
		return String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
	}

	// Children of the box whose payload spans [start, end).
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

	function child(b, box, name, skip) {
		return boxes(b, box.start + 8 + (skip || 0), box.end).find(x => x.type === name);
	}

	// Per track: handler, first sample entry type, its width/height for
	// video, and the sample count.
	function tracks(b) {
		const moov = boxes(b, 0, b.length).find(x => x.type === 'moov');
		if (!moov) return [];
		return boxes(b, moov.start + 8, moov.end).filter(x => x.type === 'trak').map(trak => {
			const mdia = child(b, trak, 'mdia');
			const hdlr = mdia && child(b, mdia, 'hdlr');
			const stbl = mdia && child(b, mdia, 'minf') && child(b, child(b, mdia, 'minf'), 'stbl');
			const stsd = stbl && child(b, stbl, 'stsd');
			const stsz = stbl && child(b, stbl, 'stsz');
			const t = {
				handler: hdlr ? type(b, hdlr.start + 16) : null,
				entry: stsd ? type(b, stsd.start + 20) : null,
				samples: stsz ? u32(b, stsz.start + 16) : -1,
			};
			if (stsd && t.handler === 'vide') {
				// VisualSampleEntry: header (8), reserved (6), data_reference_index
				// (2), pre_defined/reserved (16), then width and height
				const o = stsd.start + 16 + 8 + 24;
				t.width = (b[o] << 8) | b[o + 1];
				t.height = (b[o + 2] << 8) | b[o + 3];
			}
			return t;
		});
	}

	cases.forEach(([label, file, width, height, frames, samples]) => {
		it('should decode Smacker ' + label + ' to H.264 and PCM in mp4 with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "SMK/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "libsmacker_1;rgbyuv_1;isobmff_1;libx264_1");
			el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
			el.setAttribute("test", "");
			document.body.appendChild(el);

			el.decodingPromise
				.then(src => fetch(src))
				.then(resp => resp.arrayBuffer())
				.then(buf => {
					const bytes = new Uint8Array(buf);
					if (el.parentNode) el.parentNode.removeChild(el);
					const all = tracks(bytes);
					const v = all.find(t => t.handler === 'vide');
					const a = all.find(t => t.handler === 'soun');
					if (!v) {
						done(new Error("Regression: no video track (hdlr 'vide') found in the output mp4"));
						return;
					}
					if (v.entry !== 'avc1') {
						done(new Error("Regression: video sample entry is '" + v.entry + "', avc1 expected - x264 left out"));
						return;
					}
					if (v.width !== width || v.height !== height) {
						done(new Error("Regression: video is " + v.width + "x" + v.height + ", " + width + "x" + height +
							" expected" + (height === 2 * v.height ? " - Y scaling not applied" : "")));
						return;
					}
					if (v.samples !== frames) {
						done(new Error("Regression: " + v.samples + " video frames in the output, " + frames + " expected"));
						return;
					}
					if (!a) {
						done(new Error("Regression: no sound track (hdlr 'soun') found in the output mp4"));
						return;
					}
					if (a.samples !== samples) {
						done(new Error("Regression: " + a.samples + " sound samples in the output, " + samples + " expected"));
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
