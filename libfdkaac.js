describe('#libfdkaac', () => {
	// xHE-AAC (MPEG-D USAC) through the Fraunhofer FDK AAC decoder. isobmff
	// turns an AAC track whose AudioSpecificConfig carries AOT 42 into
	// GF_CODECID_USAC; libfdkaac is the only filter taking that codec id, plain
	// AAC stays with libfaad. Same graph and solver as libalac: isobmff needs
	// the full solver (SOLVER), see libalac.js.
	//
	// Signals: TTA/testcard.tta (10 s, 44.1 kHz stereo) encoded with exhale
	// v1.2.2, the open-source xHE-AAC encoder:
	//   testcard_xhe.m4a       preset 1, core coder only (51 kbit/s average)
	//   testcard_xhe_esbr.m4a  preset b, with eSBR (39 kbit/s average); its edit list
	//                          starts at media_time 2048, which the filter drops
	//
	// Verification: compared with Apple's decoder (ffmpeg -c:a aac_at), sample
	// by sample, no alignment needed, same length:
	//   core 441344 samples, max |d| = 1, SNR 80.7 dB
	//   eSBR 442368 samples, max |d| = 1, SNR 75.3 dB
	// ffmpeg's native decoder handles the core stream but departs from both
	// FDK and Apple (47.8 dB against this output, max |d| 159), and refuses
	// eSBR ("Not yet implemented"). Neither FDK nor Apple applies the end of
	// the edit list, so both outputs run past the 441000 samples of the
	// source (by 344 and 1368 samples).
	//
	// The references are the pipeline output, captured as in AGENTS.md step 7c.
	// Loudness normalisation, DRC and the limiter are switched off in the
	// filter, so the output does not depend on decoder defaults.
	it('should decode xHE-AAC testcard_xhe.m4a to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER,
			"isobmff_1;libfdkaac_1",
			TS + "USAC/testcard_xhe.m4a",
			TS + "out/libfdkaac/testcard_xhe.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);

	it('should decode xHE-AAC with eSBR testcard_xhe_esbr.m4a to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			SOLVER,
			"isobmff_1;libfdkaac_1",
			TS + "USAC/testcard_xhe_esbr.m4a",
			TS + "out/libfdkaac/testcard_xhe_esbr.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);
});
