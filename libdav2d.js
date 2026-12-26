describe('#libdav2d', () => {
	// Same "video" tag structure as libxevd.js and libdavs2.js: UVideo.ts
	// hardcodes destination "out.mp4" and transcode ["c=avc"], so a raw video
	// decoder always needs the encoder (libx264_1) and the mp4 muxer
	// (mp4mx_1) in the graph, and the check is structural.
	//
	// The decoding itself was checked outside karma, exactly: libdav2d.a, built
	// for WebAssembly and natively, and avmdec, the reference decoder, give the
	// same samples bit for bit on these streams (see AV2/PROVENANCE.md in
	// test_signals).

	// avm 1.0.0, the version of the final specification. The stream gives its
	// frame rate, 30 fps, which the filter reads. At 200 KB it does not come in
	// one block: only the first 108 pictures came out while the filter did not
	// ask for the whole file.
	it('should decode bbb_640x360_30fps.obu with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"libdav2d_1;mp4mx_1;libx264_1",
			TS + "AV2/bbb_640x360_30fps.obu",
			done,
			['vide'],
			288
		);
	}).timeout(120000);

	// From the test data of dav2d, written by avm 15.0.0, before the final
	// specification. No frame rate in it: 25 fps by default.
	it('should decode avm-v15.0.0-bus.352x288.l10.deltaq1.obu with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"libdav2d_1;mp4mx_1;libx264_1",
			TS + "AV2/avm-v15.0.0-bus.352x288.l10.deltaq1.obu",
			done,
			['vide'],
			10
		);
	}).timeout(120000);

	// The same pictures in an MP4 file, as the AV2 binding of the Alliance for
	// Open Media stores them: units without temporal delimiter, sequence header
	// in the sample entry (av02), pictures stored out of display order.
	it('should decode bbb_640x360_30fps.mp4 (av02 and Opus) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;libdav2d_1;mp4mx_1;libx264_1",
			TS + "AV2/bbb_640x360_30fps.mp4",
			done,
			['vide', 'soun'],
			288
		);
	}).timeout(120000);

	// au02: the sequence header is in the samples only.
	it('should decode bbb_640x360_au02.mp4 (au02) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"isobmff_1;libdav2d_1;mp4mx_1;libx264_1",
			TS + "AV2/bbb_640x360_au02.mp4",
			done,
			['vide'],
			36
		);
	}).timeout(120000);
});
