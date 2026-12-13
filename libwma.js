describe('#libwma', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// Rockbox's fixed-point libwma (WMA v1 and v2, from FFmpeg's decoder),
	// behind the filter's own ASF reader (wma_decode.c). The filter takes the
	// whole file and outputs 16-bit PCM; the decoder's delay of one frame is
	// kept at the start, as Rockbox plays it.
	//
	// Where the signals come from: test_signals/tools/gen_wma_samples.sh, 5 s
	// of TTA/testcard.tta encoded by ffmpeg's wmav1 and wmav2 encoders, at the
	// three MDCT sizes (512 at 16 kHz, 1024 at 22.05 kHz, 2048 above), mono
	// and stereo. ffmpeg's encoder only writes VLC-coded exponents, fixed
	// block lengths and no bit reservoir: LSP exponents, variable block
	// lengths and superframes that carry bits over are not covered.
	//
	// What was checked (test_signals/tools/check_wma_samples.py): ffmpeg's
	// floating-point WMA decoder, an independent implementation, gives the
	// same samples within 2 on the 16-bit scale (1 on five of the six files),
	// once Rockbox's output is moved back by two frames; and the pipeline
	// output is identical to the same code built natively. That comparison
	// is what found a Rockbox bug on WMA v1 at 1024-sample frames: sqrt(512)
	// truncated to 22 scaled the output by 0.972; rockbox-wma.patch in
	// third_parties keeps it in fixed point.
	//
	// The references below are the pipeline outputs, saved as the chain
	// produced them, once those comparisons had passed.
	const cases = [
		['WMA v2, 44.1 kHz stereo', 'testcard_v2_44k_stereo'],
		['WMA v2, 32 kHz stereo', 'testcard_v2_32k_stereo'],
		['WMA v2, 22.05 kHz mono', 'testcard_v2_22k_mono'],
		['WMA v2, 16 kHz mono', 'testcard_v2_16k_mono'],
		['WMA v1, 44.1 kHz stereo', 'testcard_v1_44k_stereo'],
		['WMA v1, 22.05 kHz stereo', 'testcard_v1_22k_stereo'],
	];

	cases.forEach(([label, name]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libwma_1",
				TS + "WMA/" + name + ".wma",
				TS + "out/libwma/" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
