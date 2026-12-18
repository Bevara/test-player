describe('#libfreeaptx', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// Raw aptX and aptX HD (.aptx, .aptxhd: the bare code-word stream of the
	// Bluetooth A2DP codecs, no header), decoded by libfreeaptx to 24-bit
	// stereo. The variant is detected from the data (parity check on the first
	// kilobyte), the rate is the filter's default, 48 kHz: the page cannot
	// pass a filter argument, and 48 kHz is what ffmpeg assumes for raw aptX.
	//
	// Where the signals come from: the first 10 s of wav/geminiani48.wav
	// (48 kHz stereo), encoded by ffmpeg 9.0.1:
	//   ffmpeg -i wav/geminiani48.wav -t 10 -c:a aptx -f aptx APTX/testcard.aptx
	//   ffmpeg -i wav/geminiani48.wav -t 10 -c:a aptx_hd -f aptx_hd APTX/testcard.aptxhd
	//
	// What was checked: both pipeline outputs (479910 stereo frames each) are
	// identical, sample for sample, to ffmpeg's aptx and aptx_hd decoders
	// shifted by 90 frames - the codec latency, which libfreeaptx removes and
	// ffmpeg does not; no other offset matches. They are also byte-identical
	// to libfreeaptx built natively, and the same with the worker, without
	// it, and on the full solver. Against the source: 26.6 dB SNR (aptX) and
	// 37.9 dB (aptX HD), the same figures as through libfreeaptx's own
	// encoder, so the codec rather than the encoder.
	//
	// The references below are the pipeline outputs, saved as the chain
	// produced them, once those comparisons had passed.
	[['testcard.aptx', 'testcard.wav'], ['testcard.aptxhd', 'testcard_hd.wav']].forEach(([src, ref]) => {
		it('should decode aptX ' + src + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libfreeaptx_1",
				TS + "APTX/" + src,
				TS + "out/libfreeaptx/" + ref,
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
