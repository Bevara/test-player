describe('#lottie', () => {
	// Lottie animations, drawn by ThorVG and shown through the video path: the
	// size, the number of pictures (counted in the file: "op" - "ip") and the
	// tracks are checked, no bytes, since the mp4 carries its creation time.
	//
	// The drawing itself was compared, picture by picture, with lottie-web, the
	// reference player, in Chrome: 35 to 50 dB on these files, the differences
	// being along the edges only. The three test cards are one animation in the
	// three forms of the format, and are drawn to the last bit alike; they come
	// from test_signals/tools/gen_lottie.py. LottieLogo1 and sunmoon are from
	// airbnb/lottie-android (Apache-2.0).
	const WITH = "lottie_1;rgbyuv_1;mp4mx_1;libx264_1";
	const cases = [
		['testcard.json', 'JSON', 50],
		['testcard.lottie', 'dotLottie, whose picture is a file of the archive', 50],
		['testcard.tgs', 'gzip, as a Telegram sticker', 50],
		['LottieLogo1.json', 'JSON of 2016, with text outlines and masks', 179],
		['sunmoon.json', '60 pictures per second', 180],
	];

	cases.forEach(([file, what, pictures]) => {
		it('should draw ' + file + ' (' + what + ') with worker', (done) => {
			create_structural_video_test(SOLVER, WITH, TS + "LOTTIE/" + file, done, ['vide'], pictures);
		}).timeout(60000);
	});
});
