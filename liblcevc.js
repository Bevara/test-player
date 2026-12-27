describe('#liblcevc', () => {
	// LCEVC (MPEG-5 Part 2, ISO/IEC 23094-2) through V-Nova's LCEVCdec. LCEVC
	// is an enhancement layer: the file is an ordinary H.264 or HEVC stream at
	// a low resolution, with LCEVC data in its SEI messages, and the decoder
	// upscales the base picture and adds the residuals it carries. A player
	// that ignores LCEVC shows the base. isobmff_1 marks such a track, which
	// goes to liblcevc_1; that one sends the base to a decoder of H.264 or HEVC,
	// takes its pictures back, applies the enhancement and outputs the
	// full-resolution picture. UVideo.ts ends the chain with ["c=avc"], hence
	// x264. SOLVER (the full solver): isobmff needs GPAC
	// symbols the minimal one does not export.
	//
	// LCEVCdec.patch: built without threads (its event dispatcher started a
	// std::thread unconditionally), without SIMD, and with the C API and CPU
	// pipeline as static libraries rather than its JavaScript wrapper. Its
	// residual decoding needs more than 256 KB of stack; the solvers have 5 MB.
	//
	// The enhanced size is only known from the LCEVC data, after the graph is
	// resolved: the filter announces twice the base size, then corrects it
	// before the first picture leaves. The 180p -> 720p file (a 4x upscale)
	// takes that path; it needed libx264's filter to recompute its stride on
	// reconfiguration.
	//
	// Signals (test_signals/LCEVC, see tools/gen_lcevc_samples.sh): V-Nova's
	// own encodes from LCEVCdec 4.3.2's test assets, of Netflix's
	// 'ElFuenteTunnel' (Open Content, CC BY 4.0), put in MP4 with MP4Box:
	//  - HEVC Main 640x360 -> 1280x720, 10 frames, B pictures;
	//  - HEVC Main 320x180 -> 1280x720, 10 frames;
	//  - H.264 High 4:2:2 10-bit 640x360 -> 1280x720, 60 frames.
	//
	// What was checked (test_signals/tools/check_lcevc_samples.py):
	//  - the decoding core (filters/liblcevc/lcevc_decode.c), built natively,
	//    gives V-Nova's expected MD5 on LCEVCdec's AVSync MP4 test assets
	//    (H.264 High 10, 960x540 -> 1920x1080), with LCEVCdec built as here
	//    and as V-Nova ships it (threads, NEON);
	//  - the same core built for WebAssembly gives the same planes as natively
	//    on all five streams, and the same 8-bit 4:2:0 conversion, which a
	//    numpy version reproduces exactly;
	//  - against the ElFuenteTunnel source, the enhanced pictures are 5 to 6 dB
	//    better than the base upscaled with a bicubic filter;
	//  - in the browser, each mp4 below decodes to the very pictures that the
	//    native decode gives once encoded by ffmpeg's libx264 with the
	//    player's settings.
	// Here: an H.264 track of the enhanced size (1280x720, where the base is
	// 640x360 or 320x180) with every picture.
	const cases = [
		['HEVC 360p -> 720p', 'ElFuente_hevc_360p_to_720p.mp4', 10, 'libde265_1'],
		['HEVC 180p -> 720p (4x)', 'ElFuente_hevc_180p_to_720p.mp4', 10, 'libde265_1'],
		['H.264 4:2:2 10-bit 360p -> 720p', 'ElFuente_avc422_10bit_360p_to_720p.mp4', 60, 'ffmpeg-h264_1'],
	];

	function findBox(bytes, type) {
		const t = [...type].map(c => c.charCodeAt(0));
		for (let i = 4; i + 4 <= bytes.length; i++) {
			if (bytes[i] === t[0] && bytes[i + 1] === t[1] && bytes[i + 2] === t[2] && bytes[i + 3] === t[3]) return i;
		}
		return -1;
	}

	function sampleCount(bytes) {
		// 'stsz': version/flags (4), sample_size (4), sample_count (4)
		const i = findBox(bytes, 'stsz');
		if (i < 0) return -1;
		const o = i + 12;
		return ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
	}

	function avc1Size(bytes) {
		// The first sample entry, read from 'stsd' (the bytes "avc1" can come
		// earlier, as a brand): version/flags (4), entry_count (4), then the
		// entry's size (4) and type (4); in a VisualSampleEntry, reserved (6),
		// data_reference_index (2), pre_defined/reserved (16), then width and
		// height (16 bits each).
		const i = findBox(bytes, 'stsd');
		if (i < 0) return null;
		const e = i + 16;
		if (String.fromCharCode(bytes[e], bytes[e + 1], bytes[e + 2], bytes[e + 3]) !== 'avc1') return null;
		const o = e + 4 + 24;
		return [(bytes[o] << 8) | bytes[o + 1], (bytes[o + 2] << 8) | bytes[o + 3]];
	}

	cases.forEach(([label, file, frames, base]) => {
		it('should decode LCEVC ' + label + ' to H.264 in mp4 with worker', (done) => {
			const el = document.createElement('video', { "is": "universal-video_1" });
			el.setAttribute("src", TS + "LCEVC/" + file);
			el.setAttribute("using", SOLVER);
			el.setAttribute("with", "isobmff_1;liblcevc_1;" + base + ";mp4mx_1;libx264_1");
			el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
			el.setAttribute("test", "");
			document.body.appendChild(el);

			el.decodingPromise
				.then(src => fetch(src))
				.then(resp => resp.arrayBuffer())
				.then(buf => {
					const bytes = new Uint8Array(buf);
					if (el.parentNode) el.parentNode.removeChild(el);
					const text = new TextDecoder('latin1').decode(bytes);
					if (!hasHandlerType(bytes, 'vide')) {
						done(new Error("Regression: no video track (hdlr 'vide') found in the output mp4"));
						return;
					}
					if (text.indexOf('uncv') !== -1 || text.indexOf('hvc1') !== -1 || text.indexOf('avcC') === -1) {
						done(new Error("Regression: video track is not H.264 (uncv=" + (text.indexOf('uncv') !== -1) +
							" hvc1=" + (text.indexOf('hvc1') !== -1) + ") - the source was passed through or x264 left out"));
						return;
					}
					const size = avc1Size(bytes);
					if (!size || size[0] !== 1280 || size[1] !== 720) {
						done(new Error("Regression: output is " + (size ? size.join('x') : 'of unknown size') +
							", 1280x720 expected - the enhancement was not applied"));
						return;
					}
					const n = sampleCount(bytes);
					if (n !== frames) {
						done(new Error("Regression: " + n + " samples in the output, " + frames + " expected"));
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
