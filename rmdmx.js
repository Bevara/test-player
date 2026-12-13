describe('#rmdmx', () => {
	// Byte-hash comparison (create_test with "wav"): a WAV out of this chain is
	// reproducible.
	//
	// rmdmx reads RealMedia (.ra, .rm, .rma) and emits the RealAudio "dnet"
	// stream - AC-3 with every pair of bytes swapped - as unframed AC-3, which
	// the rfac3 reframer and the a52dec decoder of liba52 take from there. The
	// other RealAudio codecs (Cook, ATRAC3, Sipro, AAC, 14.4/28.8) are refused
	// with a message.
	//
	// Where the signals come from: test_signals/tools/gen_ra_samples.sh, 5 s
	// of TTA/testcard.tta encoded by ffmpeg's AC-3 encoder and RealMedia
	// muxer: 44.1 kHz stereo, 32 kHz mono, and 48 kHz 5.1 with a different
	// signal on each channel (the recording in front, sines of 440 Hz, 60 Hz,
	// 1 kHz and 2.5 kHz on the others).
	//
	// What was checked (test_signals/tools/check_ra_samples.py): the output
	// has ffmpeg's rate, channel count and length; each channel matches the
	// same channel of ffmpeg's decode; the samples agree within 3 LSB (mono),
	// 23 (5.1) and 59 (stereo, on the few blocks with short transforms, where
	// both decoders are equally close to the source). The chain's output is
	// also identical, byte for byte, to liba52 decoding the same frames
	// extracted to a plain .ac3 - on these three files and on four longer
	// RealAudio files (105 to 244 s) that are not published.
	//
	// The 5.1 file is what found that liba52 handed out its channels in its
	// own order (LFE first, centre between left and right) under GPAC's
	// channel layout; fixed in liba52 1.0.10.
	//
	// The references below are the pipeline outputs, saved as the chain
	// produced them, once those comparisons had passed.
	const cases = [
		['RealAudio AC-3, 44.1 kHz stereo', 'testcard_dnet_44k_stereo'],
		['RealAudio AC-3, 48 kHz 5.1', 'testcard_dnet_48k_51'],
		['RealAudio AC-3, 32 kHz mono', 'testcard_dnet_32k_mono'],
	];

	cases.forEach(([label, name]) => {
		it('should decode ' + label + ' to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				"mm_solver_minimal_1.0.1",
				"rmdmx_1;liba52_1",
				TS + "RealAudio/" + name + ".ra",
				TS + "out/rmdmx/" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
