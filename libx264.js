describe('#libx264', () => {
	// Non-regression test for the "SOLVER (the full solver) + libx264_1" bug
	// fixed on 2026-08-31: loader.js used to force-instantiate the "wcenc"
	// filter unconditionally (regardless of use-webcodec), so once wcenc
	// failed ("Codec/Profile not supported") the video PID was disconnected
	// with no fallback to libx264_1's encx264, leaving an audio-only mp4.
	//
	// Structural test, not a byte-hash reference - see
	// create_structural_video_test in test.js for why.
	it('should transcode Big_Buck_Bunny_Trailer_400p.ogv to mp4 with both audio and video tracks', (done) => {
		create_structural_video_test(
			SOLVER,
			"ogg_1;vorbis_1;theora_1;mp4mx_1;libx264_1",
			TS + "ogv/Big_Buck_Bunny_Trailer_400p.ogv",
			done,
			['vide', 'soun'],
			813
		);
	}).timeout(90000);

	// The matrix the player must use, in the mp4's colr box: without it Chrome
	// on macOS reads 720x576 as BT.709, and DVD, DV and SD broadcast, which are
	// BT.601, came out with the wrong colours. Checked here in the file, as a
	// test on the pixels would depend on how the browser guesses.
	//
	// Returns [primaries, transfer, matrix, full range] or null without a box.
	const encodedColour = (modules, signal) => {
		const el = document.createElement('video', { "is": "universal-video_1" });
		el.setAttribute("src", TS + signal);
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", modules);
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		el.setAttribute("test", "");
		document.body.appendChild(el);
		return el.decodingPromise
			.then(src => fetch(src))
			.then(resp => resp.arrayBuffer())
			.then(buf => {
				const b = new Uint8Array(buf);
				const tag = [...'colrnclx'].map(c => c.charCodeAt(0));
				for (let i = 0; i + 15 <= b.length; i++)
					if (tag.every((c, k) => b[i + k] === c))
						return [b[i + 9], b[i + 11], b[i + 13], b[i + 14] >> 7];
				return null;
			})
			.finally(() => el.remove());
	};

	// 2 is "unspecified", 6 is BT.601
	it('should say BT.601 for an SD broadcast that does not name its matrix', () =>
		encodedColour("mpegdmx_1;libmpeg2_1;libmad_1;mp4mx_1;libx264_1;libopusenc_1", "TS/testcard_dvb.ts")
			.then(colour => expect(colour).to.deep.equal([2, 2, 6, 0]))
	).timeout(60000);

	it('should say BT.601 for what rgbyuv converted', () =>
		encodedColour("avidmx_1;libjpeg_1;rgbyuv_1;mp4mx_1;libx264_1", "MJPEG/testcard.avi")
			.then(colour => expect(colour).to.deep.equal([2, 2, 6, 0]))
	).timeout(60000);

	it('should say nothing for a size that does not tell', () =>
		encodedColour("mpegdmx_1;libmpeg2_1;libmad_1;mp4mx_1;libx264_1;libopusenc_1", "PS/testcard_vcd.mpg")
			.then(colour => expect(colour).to.equal(null))
	).timeout(60000);

	// x264 counts time in the clock of the source, which is not always the
	// numerator of its frame rate: 1000 against 1000000000 or 60 in WebM. Until
	// 1.0.14 it was given the latter, and spread its bit rate over a wrong
	// duration: the first file came out in 20 KB, unrecognisable, and the
	// second in 19 MB. They now weigh about 1 MB each, for 10 s in 640x360.
	const encodedSize = (modules, signal) => {
		const el = document.createElement('video', { "is": "universal-video_1" });
		el.setAttribute("src", TS + signal);
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", modules);
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		el.setAttribute("test", "");
		document.body.appendChild(el);
		return el.decodingPromise
			.then(src => fetch(src))
			.then(resp => resp.arrayBuffer())
			.then(buf => buf.byteLength)
			.finally(() => el.remove());
	};

	[
		['a frame rate given in nanoseconds', "webmdmx_1;libvpx_1;mp4mx_1;libx264_1", "VP9/UshaikaRiverEmb_640x360.webm"],
		['a frame rate that is not a divisor of the clock', "webmdmx_1;libaom_1;mp4mx_1;libx264_1", "AV1/CityHall_640x360.webm"],
	].forEach(([what, modules, signal]) =>
		it('should keep a sensible size with ' + what, () =>
			encodedSize(modules, signal).then(bytes => expect(bytes).to.be.within(400000, 3000000))
		).timeout(60000));
});
