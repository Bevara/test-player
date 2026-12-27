describe('#segy', () => {
	// Seismic sections of SEG-Y files.
	//
	// Signals: test_signals/tools/gen_edf_segy_samples.py, all computed.
	//
	// Verification: every sample has the value that segyio gives, for these files and
	// for 55 of the tests of segyio, in ten formats and both byte orders. shot.sgy,
	// whose traces have not one length, is not read by segyio.
	//
	// References are the pipeline output, looked at.
	const files = [
		['volume.sgy', 'the middle section of a volume, IBM floats'],
		['line_le.sgy', 'a line of revision 2, little endian'],
		['speeds.sgy', 'speeds, without negative values'],
		['shot.sgy', 'traces of different lengths'],
	];
	files.forEach(([file, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'segy_1',
				TS + 'SEGY/' + file,
				TS + 'out/segy/' + file.replace(/\..*/, '') + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
