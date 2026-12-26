describe('#ffmpeg-eac3', () => {
	// E-AC-3 (Dolby Digital Plus) through FFmpeg's decoder, built alone.
	//
	// Signals: synthetic, one tune per channel, encoded by ffmpeg, see
	// test_signals/tools/gen_eac3_samples.py. The 7.1 one, that ffmpeg cannot
	// write, joins a 5.1 stream and dependent frames of a modified encoder.
	//
	// Verification: against Apple's decoder, the 7.1 signal is the same on each
	// channel at 74 dB or more (43 dB on the low frequencies), and six streams
	// of FFmpeg's test suite, made by Dolby's encoders, have the same channels
	// at the same levels. Against ffmpeg, these files are within 1.3 units of
	// 32768 before rounding.
	//
	// References are the pipeline output, saved as the chain produced it.
	const files = [
		['surround_5.1.eac3', 'a raw 5.1 stream', '', 'surround_5.1'],
		['surround_7.1.eac3', 'a raw 7.1 stream, with dependent frames', '', 'surround_7.1'],
		['stereo_44100.ec3', 'a raw stereo stream at 44.1 kHz', '', 'stereo_44100'],
		['surround.mp4', '5.1 in MP4', 'isobmff_1;', 'surround'],
		['stereo.ts', 'stereo in a transport stream, numbered as ATSC does', 'mpegdmx_1;', 'stereo'],
	];
	files.forEach(([file, what, demux, ref]) => {
		it('should decode E-AC-3, ' + what + ', to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				// the demultiplexers need the full solver
				demux ? SOLVER : SOLVER_MINIMAL,
				demux + "ffmpeg-eac3_1",
				TS + "EAC3/" + file,
				TS + "out/ffmpeg-eac3/" + ref + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(20000);
	});
});
