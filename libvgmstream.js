describe('#libvgmstream', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// vgmstream (r2168-70, built-in decoders only: no mpg123, Vorbis, FFmpeg,
	// CELT or Speex) reads several hundred game-audio formats; the filter takes
	// the whole file and outputs 16-bit PCM, loops ignored (played once).
	//
	// Where the signals come from: test_signals/tools/gen_vgm_samples.sh, all
	// cut from TTA/testcard.tta. AST, APM, ASF (Argonaut) and TUN (High Voltage
	// ALP) are written by ffmpeg's muxers. ADX, VAG and BRSTM by
	// test_signals/tools/write_vgm.py, because nothing installed writes them as
	// their native decoders read them: ffmpeg's ADX follows its own scale
	// convention (vgmstream, like CRI's library, multiplies by scale + 1, and
	// ffmpeg's files drift once decoded that way), and nothing writes VAG or
	// BRSTM at all.
	//
	// What was checked (test_signals/tools/check_vgm_samples.py), 0 differing
	// samples in all seven, same rate, channel count and length:
	//  - AST, APM, ASF, TUN against ffmpeg's decoders;
	//  - ADX, VAG, BRSTM against write_vgm.py's reconstruction, each format's
	//    reference arithmetic written independently of vgmstream: CRI ADX v4
	//    (scale + 1, one >> 12), PS-ADPCM ((coef * hist) >> 6), Nintendo
	//    DSP-ADPCM (+1024 before >> 11). ffmpeg differs on these three by
	//    design, measured and reported only: max 513 on ADX (scale taken as
	//    is), 81 on VAG (rounds towards zero), 29 on BRSTM (no +1024).
	// The seven outputs are also identical, PCM byte for byte, to the native
	// vgmstream-cli built from the same sources (-i, ignore loops).
	//
	// Not covered: ffmpeg's Westwood AUD (its IMA multiplies where the
	// original shifts and adds; the 1-LSB gaps never decay in IMA, and
	// vgmstream's decode of that file drifts) and its KVAG .vag (a variant
	// vgmstream does not read). HCA, ATRAC9 and the Nintendo DSP family beyond
	// BRSTM have no encoder here.
	//
	// The references below are the pipeline outputs, captured as AGENTS.md
	// step 7c describes, once those comparisons had passed.
	const cases = [
		['CRI ADX', 'adx'],
		['Nintendo AST (PCM)', 'ast'],
		['Ubisoft APM (IMA ADPCM)', 'apm'],
		['Argonaut ASF', 'asf'],
		['High Voltage ALP (TUN)', 'tun'],
		['Sony VAG (PS-ADPCM)', 'vag'],
		['Nintendo BRSTM (DSP-ADPCM)', 'brstm'],
	];

	cases.forEach(([label, ext]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libvgmstream_1",
				TS + "VGM/testcard." + ext,
				TS + "out/libvgmstream/testcard_" + ext + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
