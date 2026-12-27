describe('#webmdmx', () => {
	// Matroska files, whose tracks go to the filter that decodes each codec.
	//
	// Signals: synthetic, see test_signals/tools/gen_matroska_samples.py.
	//
	// Verification against ffmpeg: TrueHD and FLAC give the same samples, AC-3
	// is within 1 on 16 bits (92 dB) once put at the same offset. The packets of
	// ac3_stripped.mkv lost their first two bytes, which the track holds once.
	//
	// References are the pipeline output, saved as the chain produced it.
	// PCM, that is only read beside a picture, is in ffmpeg-ffv1.js.
	const files = [
		['truehd.mkv', 'TrueHD in 5.1', 'ffmpeg-truehd_1', 'ffmpeg-truehd/surround_5.1'],
		['flac.mkv', 'FLAC', 'libflac_1', 'webmdmx/flac'],
		['ac3_stripped.mkv', 'AC-3 with its headers stripped', 'liba52_1', 'webmdmx/ac3_stripped'],
	];
	files.forEach(([file, what, codec, ref]) => {
		it('should decode ' + what + ' from a mkv, to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				SOLVER,
				'webmdmx_1;' + codec,
				TS + 'MATROSKA/' + file,
				TS + 'out/' + ref + '.wav',
				done,
				'wav',
				false,
				false
			);
		}).timeout(20000);
	});

	// B pictures: Matroska gives the time a picture is shown at only
	it('should decode H.264 and AAC from a mkv with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			'webmdmx_1;ffmpeg-h264_1;libfaad_1;mp4mx_1;libx264_1',
			TS + 'MATROSKA/h264_aac.mkv',
			done,
			['vide', 'soun'],
			75
		);
	}).timeout(60000);

	it('should decode HEVC and E-AC-3 from a mkv with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			'webmdmx_1;libde265_1;ffmpeg-eac3_1;mp4mx_1;libx264_1',
			TS + 'MATROSKA/hevc_eac3.mkv',
			done,
			['vide', 'soun'],
			75
		);
	}).timeout(60000);
});
