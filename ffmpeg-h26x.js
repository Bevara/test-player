describe('#ffmpeg-h26x', () => {
	// H.261 and H.263 are the two ITU-T video recommendations with no free
	// standalone decoder to build a filter on, so this module is ffmpeg
	// configured with --disable-everything and those two decoders alone. That
	// is what keeps it at 144 KB once compressed.
	//
	// Both signals are AVI rather than elementary streams, for different
	// reasons. H.261 has no alternative - it predates every container GPAC
	// muxes, which is also why it has no GPAC codec identifier: avidmx tags
	// the pid with the fourcc itself and ff_common maps that back to
	// AV_CODEC_ID_H261. H.263 does have a reframer, rfh263, shipped in this
	// module, and a raw .263 decodes correctly through it; the container is
	// used here only because H.263 numbers its pictures with a temporal
	// reference and never says how many there are per second, so a raw stream
	// falls back to the 15 fps of the recommendation.
	//
	// 50 frames each, 352x288 (CIF). The decoded pictures are those that ffmpeg
	// gives with its code in C, byte for byte, for both files, and for the bare
	// stream and a Sorenson H.263 in FLV.
	//
	// SOLVER (the full solver), not mm_solver_minimal_1.0.1: isobmff needs about fifty GPAC symbols
	// the minimal solver does not export (see libalac.js for the detail).
	it('should decode testcard.avi (H.261) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"avidmx_1;ffmpeg-h26x_1;mp4mx_1;libx264_1",
			TS + "H261/testcard.avi",
			done,
			['vide'],
			50
		);
	}).timeout(120000);

	it('should decode testcard.263 (H.263 alone) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"ffmpeg-h26x_1;mp4mx_1;libx264_1",
			TS + "H263/testcard.263",
			done,
			['vide'],
			50
		);
	}).timeout(120000);

	it('should decode testcard.avi (H.263) with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			"avidmx_1;ffmpeg-h26x_1;mp4mx_1;libx264_1",
			TS + "H263/testcard.avi",
			done,
			['vide'],
			50
		);
	}).timeout(120000);
});
