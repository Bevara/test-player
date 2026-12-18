describe('#libbcg729', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// ITU-T G.729 Annex A/B, decoded by bcg729 1.1.2 (Belledonne
	// Communications) to 16-bit mono at 8 kHz. Two file forms, both without a
	// header: raw 10-octet frames (.g729), and the ITU-T serial bitstream
	// (.bit: sync word, bit count, one 16-bit word per bit), the only one of
	// the two that can carry Annex B's SID and untransmitted frames.
	//
	// Where the signals come from: test_signals/tools/gen_g729_samples.sh,
	// TTA/testcard.tta down-mixed to 8 kHz mono (10 s) and encoded by bcg729's
	// own encoder (ffmpeg has no G.729 encoder):
	//   testcard.g729     Annex A, VAD off, 1000 speech frames;
	//   testcard_vad.bit  Annex B, VAD on; a 2 s low-level noise pause in the
	//                     middle gives 809 speech, 3 SID and 188 untransmitted
	//                     frames.
	//
	// What was checked:
	//   - the bcg729 test-pattern archive (v1.1.2, built from the ITU-T G.729A
	//     and G.729B test vectors: algthm, erasure, fixed, lsp, overflow,
	//     parity, pitch, speech, tame, test, and the six Annex B sequences),
	//     rewritten as .bit files and decoded through this chain: 16 of 16
	//     identical, sample for sample, to the expected outputs - 12 333
	//     frames, erasures and comfort noise included;
	//   - both signals: identical to bcg729 built natively;
	//   - testcard.g729 remuxed to .bit by ffmpeg's bit muxer: same output as
	//     the raw file;
	//   - against ffmpeg's G.729 decoder (main body, not Annex A, so not
	//     bit-exact by design): 20.9 dB SNR on testcard.g729, no offset.
	//     ffmpeg cannot read testcard_vad.bit: its bit demuxer assumes whole
	//     octets and loses sync on the 15-bit SID frames.
	//
	// The references below are the pipeline outputs, saved as the chain
	// produced them, once those comparisons had passed.
	[['testcard', 'g729'], ['testcard_vad', 'bit']].forEach(([name, ext]) => {
		it('should decode G.729 ' + name + '.' + ext + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"libbcg729_1",
				TS + "G729/" + name + "." + ext,
				TS + "out/libbcg729/" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
