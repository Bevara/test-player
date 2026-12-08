describe('#libmpeghdec', () => {
	// MPEG-H 3D Audio through the Fraunhofer MPEG-H decoder (mpeghdec r4.0.1).
	// isobmff turns an mhm1 track into a GF_CODECID_MHAS pid (mha1 into
	// GF_CODECID_MPHA, with the mhaC as decoder config); libmpeghdec renders
	// the scene to stereo (CICP 2, its default: the page cannot pass a filter
	// argument) and outputs 16-bit PCM. Same graph and solver as libfdkaac:
	// isobmff needs the full solver (SOLVER).
	//
	// Signals: Fraunhofer's own test bitstreams (mpegh-test-content,
	// CC BY-NC-ND 4.0, see test-signals/MPEGH/README.md), 48 kHz Baseline
	// profile at 32 kbit/s: stereo, 5.1 and 22.2 channel beds, and a stream
	// whose configuration changes twice (stereo, 5.1+2H, 5.1).
	//
	// Verification: there is no MPEG-H decoder outside Fraunhofer's (ffmpeg
	// has none), so the check is against Fraunhofer's mpeghDecoder tool built
	// natively. The library picks its fixed-point tables per architecture
	// (FDK_archdef.h: 16-bit tables for wasm and x86, 32-bit on arm64), so
	// the tool was built with the wasm32 configuration forced: the output of
	// this chain is then identical, sample for sample, on all seven files
	// tried (the four below, mono, LC-compatible stereo, and a one-minute
	// 3D mix with objects). Against the stock arm64 and x86_64 builds it
	// differs by 1 LSB at most on these files (3 on the 3D mix), which is
	// those architectures' own rounding. Lengths match exactly: 28800 samples
	// for 0.6 s, 86400 for 1.8 s.
	//
	// References are the pipeline output, captured as in AGENTS.md step 7c.
	const files = [
		'mpegh_cicp_02_baseline_32kbps',
		'mpegh_cicp_06_baseline_32kbps',
		'mpegh_cicp_13_baseline_32kbps',
		'mpegh_config_change_cicp_2_14_6_baseline_32kbps',
	];
	files.forEach((name) => {
		it('should decode MPEG-H ' + name + '.mp4 to wav with worker', (done) => {
			create_test('audio',
				'universal-audio_1',
				SOLVER,
				"isobmff_1;libmpeghdec_1",
				TS + "MPEGH/" + name + ".mp4",
				TS + "out/libmpeghdec/" + name + ".wav",
				done,
				"wav",
				false,
				false
			);
		}).timeout(60000);
	});
});
