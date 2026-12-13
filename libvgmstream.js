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
	// vgmstream does not read). HCA and the Nintendo DSP family beyond BRSTM
	// have no encoder here.
	//
	// ATRAC9 (.at9): no free encoder exists, so test_signals/tools/
	// gen_at9_samples.c is one, built on vgmstream's own decoder core (its bit
	// allocation, codebook selection and IMDCT). Four files: 48 kHz stereo
	// block (intensity stereo with signs) at 4 frames per superframe, 48 kHz
	// dual mono at 1, 24 and 12 kHz mono; all eight scalefactor modes, the
	// four gradient modes, reused band info, both Huffman codebook sets, raw
	// and fine coefficients. Band extension (BEX) is left out: ffmpeg and
	// vgmstream implement it differently and no real file was at hand to
	// tell which is right. What was checked (tools/check_at9_samples.py):
	// ffmpeg's independent atrac9 decoder reads every file without an error
	// and to vgmstream's values within 0.15 on the 16-bit scale, every
	// sample, with its output inverted (polarity only); the pipeline output
	// is identical to vgmstream's core built natively without fused
	// multiply-adds.
	//
	// The references below are the pipeline outputs, saved as the chain
	// produced them, once those comparisons had passed.
	const cases = [
		['CRI ADX', 'adx'],
		['Nintendo AST (PCM)', 'ast'],
		['Ubisoft APM (IMA ADPCM)', 'apm'],
		['Argonaut ASF', 'asf'],
		['High Voltage ALP (TUN)', 'tun'],
		['Sony VAG (PS-ADPCM)', 'vag'],
		['Nintendo BRSTM (DSP-ADPCM)', 'brstm'],
	];

	const at9_cases = [
		['Sony ATRAC9, 48 kHz stereo', '48k_stereo'],
		['Sony ATRAC9, 48 kHz dual mono', '48k_dualmono'],
		['Sony ATRAC9, 24 kHz mono', '24k_mono'],
		['Sony ATRAC9, 12 kHz mono', '12k_mono'],
	];

	const files = cases.map(([label, ext]) => [label, 'testcard.' + ext, 'testcard_' + ext])
		.concat(at9_cases.map(([label, v]) => [label, 'testcard_at9_' + v + '.at9', 'testcard_at9_' + v]));

	files.forEach(([label, signal, ref]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libvgmstream_1",
				TS + "VGM/" + signal,
				TS + "out/libvgmstream/" + ref + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
