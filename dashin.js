describe('#dashin', () => {
	// DASH sessions, and in particular 360-degree video cut in tiles (SRD, ISO/IEC
	// 23009-1 annex H), so that only what is looked at has to be fetched. The
	// signals come from test_signals/tools/gen_omaf_samples.py --tiles:
	//   srd-avc   eight videos of their own over a small picture of the whole;
	//             the compositor places them, no filter puts them together;
	//   srd-hevc  one HEVC picture of independent tiles, one track per tile:
	//             tileagg puts them back in one stream before the decoder.
	const avc = "isobmff_1;dashin_1;openh264_1";
	const hevc = "isobmff_1;dashin_1;tileagg_1;libde265_1";
	const view = (dir, filters, look, reference) => function (done) {
		this.timeout(60000);
		create_canvas_view_test(this, SOLVER, filters, TS + "SRD/" + dir + "/stream.mpd" + look, TS + "out/srd/" + reference, 24, done);
	};

	// Without WebGL as well: the mp4 made from the tiles must hold every picture.
	// tileagg counts, since libde265 does not take a base track without tiles.
	it('should join the HEVC tiles of a DASH session with worker', (done) => {
		create_structural_video_test(
			SOLVER,
			hevc + ";mp4mx_1;libx264_1",
			TS + "SRD/srd-hevc/stream.mpd",
			done,
			['vide'],
			200
		);
	}).timeout(400000);	// encodes 200 pictures of 1920x960

	it('should show AVC tiles flat', view("srd-avc", avc, "", "flat.png"));
	it('should show AVC tiles in 360', view("srd-avc", avc, "#360", "front.png"));
	it('should show HEVC tiles flat', view("srd-hevc", hevc, "", "flat.png"));
	it('should show HEVC tiles in 360', view("srd-hevc", hevc, "#360", "front.png"));
});
