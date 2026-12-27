describe('#ffmpeg-truehd', () => {
	// Dolby TrueHD and MLP through FFmpeg's decoders, built alone.
	//
	// Signals: synthetic, one tune per channel, encoded by ffmpeg, see
	// test_signals/tools/gen_truehd_samples.py.
	//
	// Verification: both formats are lossless. These files, and those of
	// FFmpeg's test suite made by other encoders (Atmos in 7.1, 5.1, mono, a
	// DVD-Audio extract), give the 16 high bits of what ffmpeg decodes, sample
	// for sample. surround_disc.thd has AC-3 frames between the units, as on
	// Blu-ray discs: it has the reference of surround_5.1.thd, as the MP4 has.
	//
	// References are the pipeline output, saved as the chain produced it.
	const files = [
		['surround_5.1.thd', 'TrueHD, raw, in 5.1', '', 'surround_5.1'],
		['surround_disc.thd', 'TrueHD with its AC-3 version, as on discs', '', 'surround_5.1'],
		['stereo_96k.mlp', 'MLP, raw, at 96 kHz', '', 'stereo_96k'],
		['surround.mp4', 'TrueHD in MP4', 'isobmff_1;', 'surround_5.1'],
		['stereo.m2ts', 'TrueHD in the transport stream of a disc', 'mpegdmx_1;', 'stereo'],
	];
	files.forEach(([file, what, demux, ref]) => {
		it('should decode ' + what + ', to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				// the demultiplexers need the full solver
				demux ? SOLVER : SOLVER_MINIMAL,
				demux + "ffmpeg-truehd_1",
				TS + "TRUEHD/" + file,
				TS + "out/ffmpeg-truehd/" + ref + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(20000);
	});
});
