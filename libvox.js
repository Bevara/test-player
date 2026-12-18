describe('#libvox', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible, unlike the PNG the image filters produce.
	//
	// Whole-file decoder on mm_solver_minimal_1.0.1, like libilbc: a Dialogic
	// VOX file is bare OKI ADPCM, two 4-bit codes per byte, high nibble first,
	// with no header at all. The decoder is written in the filter from
	// Dialogic's application note 00-1366-001; there is no library behind it.
	// The rate is not in the file and the page cannot pass srate=, so the
	// filter's default is what runs here: 8000 Hz, what SoX assumes for .vox.
	//
	// The signal is 10 s of wav/geminiani48.wav, resampled to 8 kHz mono by
	// ffmpeg and encoded by SoX 14.4.2 (sox src8k.wav testcard.vox).
	//
	// Where the reference comes from. The decode is integer arithmetic, so the
	// check is exact: against SoX (sox -t vox) and ffmpeg (adpcm_ima_oki), not
	// one sample of 80000 differs - nor against the same decoder built
	// natively and fed in uneven pieces, which exercises the state carried
	// from one input block to the next. Against the source before encoding,
	// 20.9 dB SNR. The reference is the pipeline output, saved as the chain
	// produced it, after that comparison.
	//
	// The one choice the note leaves open matters: its difference formula,
	// ss*B2 + ss/2*B1 + ss/4*B0 + ss/8, has to be truncated once, as
	// (2*magnitude+1)*ss >> 3. Truncating each term separately drifts away
	// from the encoder's estimate; on this signal it gives -3.7 dB SNR.
	it('should decode testcard.vox to wav with worker', (done) => {
		create_test('audio',
			'universal-audio_1',
			"mm_solver_minimal_1.0.1",
			"libvox_1",
			TS + "VOX/testcard.vox",
			TS + "out/libvox/testcard.wav",
			done,
			"wav",
			false,
			false
		);
	}).timeout(60000);
});
