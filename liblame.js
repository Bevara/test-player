describe('#liblame', () => {
	// WAV -> MP3 in mp4, decoded again by the browser and compared with the
	// source. An mp4 of the right length with one MP3 track proves little: until
	// 2026-12-16 enclame produced one whose sound came 47 ms late (the delay of
	// the codec was not declared, and LAME's empty Xing frame was left in front),
	// and which was noise for mono and for 5.1 (both were handed to LAME as if
	// they were stereo). Nothing checked it.
	//
	// The signal-to-noise ratio is computed without looking for an alignment: a
	// shift of a few samples is enough to bring it down to 0 dB.
	// Thresholds: 3 dB or so under what is measured, which is also what ffmpeg's
	// libmp3lame gives at the same 128 kb/s.
	//
	// Recent versions of Chrome (156 and 159 seen, not 150) cut the delay of an MP3 in
	// mp4 twice, in ffmpeg's files as in ours: the sound then starts 1105 samples too
	// early. The edit list is therefore read in the file, where it must say 1105, and
	// the comparison starts 1105 samples further when the browser has cut that much
	// too much. Any other shift still fails.
	//
	// The module is libmp3lame_1, liblame is its repository.

	/* channel -> gain on the left and on the right, as enc_lame.c mixes 5.1 */
	const G = Math.SQRT1_2, SUM = 1 + 2 * G;
	const MIX_51 = [[1, 0], [0, 1], [G, G], [0, 0], [G, 0], [0, G]].map(g => g.map(x => x / SUM));

	/* encoder and decoder delay, at the rates of MPEG-1 */
	const DELAY = 576 + 529;

	/* where the first edit of the file starts, in samples */
	function editStart(mp4, text) {
		const elst = text.indexOf('elst');
		if (elst < 0) return 0;
		const v = new DataView(mp4, elst + 4);
		return v.getUint8(0) ? Number(v.getBigInt64(16)) : v.getInt32(12);
	}

	function readWav(buf) {
		const v = new DataView(buf);
		let pos = 12, channels = 0, rate = 0;
		while (pos + 8 <= v.byteLength) {
			const id = String.fromCharCode(v.getUint8(pos), v.getUint8(pos + 1), v.getUint8(pos + 2), v.getUint8(pos + 3));
			const size = v.getUint32(pos + 4, true);
			if (id === 'fmt ') { channels = v.getUint16(pos + 10, true); rate = v.getUint32(pos + 12, true); }
			if (id === 'data') {
				const n = Math.floor(Math.min(size, v.byteLength - pos - 8) / (2 * channels));
				const pcm = new Int16Array(buf.slice(pos + 8, pos + 8 + n * 2 * channels));
				return { channels, rate, n, at: (c, i) => pcm[i * channels + c] / 32768 };
			}
			pos += 8 + size + (size & 1);
		}
		throw new Error('no data chunk in the source');
	}

	async function encodeAndCompare(file, channels, minSnr) {
		const el = document.createElement('audio', { "is": "universal-audio_1" });
		el.setAttribute("src", TS + file);
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", "rfpcm_1;libmp3lame_1;mp4mx_1");
		el.setAttribute("out", "mp4");
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		el.setAttribute("use-worker", "");
		el.setAttribute("test", "");
		document.body.appendChild(el);
		try {
			const mp4 = await (await fetch(await el.decodingPromise)).arrayBuffer();
			// the sample entry mp4mx writes for MP3 is '.mp3'
			const text = new TextDecoder('latin1').decode(new Uint8Array(mp4));
			if (text.indexOf('ipcm') !== -1 || text.indexOf('.mp3') === -1)
				throw new Error("Regression: the sound was not encoded to MP3, mp4mx took the PCM as it is");

			if (editStart(mp4, text) !== DELAY)
				throw new Error("Regression: the edit list starts at " + editStart(mp4, text) + ", expected " + DELAY);

			const src = readWav(await (await fetch(TS + file)).arrayBuffer());
			const out = await new OfflineAudioContext(1, 1, src.rate).decodeAudioData(mp4);
			if (out.numberOfChannels !== channels)
				throw new Error("Regression: " + out.numberOfChannels + " channels instead of " + channels);
			// MP3 stops at 48 kHz, to which LAME brings the 88.2 kHz source
			const cut = out.length < src.n - 1 ? Math.round(DELAY * src.rate / Math.min(src.rate, 48000)) : 0;
			if (out.length + cut < src.n - 1)
				throw new Error("Regression: " + out.length + " samples, the source has " + src.n);

			for (let c = 0; c < channels; c++) {
				const got = out.getChannelData(c);
				let signal = 0, noise = 0;
				for (let i = cut; i < src.n; i++) {
					let s = 0;
					if (src.channels === 6) for (let k = 0; k < 6; k++) s += src.at(k, i) * MIX_51[k][c];
					else s = src.at(c, i);
					signal += s * s;
					noise += (s - got[i - cut]) * (s - got[i - cut]);
				}
				const snr = 10 * Math.log10(signal / noise);
				console.log(file + ' channel ' + c + ': ' + snr.toFixed(2) + ' dB, ' + out.length + '/' + src.n + (cut ? ', delay cut twice by the browser' : ''));
				if (!(snr >= minSnr))
					throw new Error("Regression: channel " + c + " is at " + snr.toFixed(1) + " dB of the source, expected " + minSnr + " or more");
			}
		} finally {
			if (el.parentNode) el.parentNode.removeChild(el);
		}
	}

	it('should encode stereo at 48 kHz, in place', () => encodeAndCompare("wav/geminiani48.wav", 2, 12)).timeout(120000);
	it('should encode stereo at 44.1 kHz, in place', () => encodeAndCompare("out/libape/ff-16b-2c-44100hz.wav", 2, 22)).timeout(120000);
	it('should encode mono, in place', () => encodeAndCompare("out/libflac/ff-16b-1c-44100hz.wav", 1, 12)).timeout(120000);
	it('should mix 5.1 down to stereo, in place', () => encodeAndCompare("out/libdsd/testcard_dsd64_51_dsf.wav", 2, 22)).timeout(120000);

	// Until 2026-12-27 24-bit sound went into the mp4 as it was, and a first
	// repair lost the first second: the delay was counted in milliseconds.
	it('should encode 24-bit sound, from recit24bit.flac', async () => {
		const el = document.createElement('audio', { "is": "universal-audio_1" });
		el.setAttribute("src", TS + "recit24bit.flac");
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", "libflac_1;libmp3lame_1;mp4mx_1");
		el.setAttribute("out", "mp4");
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		el.setAttribute("use-worker", "");
		el.setAttribute("test", "");
		document.body.appendChild(el);
		try {
			const mp4 = await (await fetch(await el.decodingPromise)).arrayBuffer();
			const text = new TextDecoder('latin1').decode(new Uint8Array(mp4));
			if (text.includes('ipcm') || !text.includes('.mp3')) throw new Error('the sound is not MP3');
			if (editStart(mp4, text) !== DELAY) throw new Error('the sound starts at sample ' + editStart(mp4, text) + ' and not ' + DELAY);
			if (mp4.byteLength > 300000) throw new Error('9 s in ' + mp4.byteLength + ' bytes');
		} finally {
			el.remove();
		}
	}).timeout(120000);
});
