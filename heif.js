describe('#heif', () => {
	// heif only reads the container; what it gives decides the other filters.
	// The testcard files are made by test_signals/tools/gen_heif_samples.py,
	// the others come from the libheif and Nokia HEIF examples.
	//
	// References captured from the player, after comparing it with two other
	// decoders. Against macOS (sips): 38 to 54 dB, and the same crop, rotation
	// and mirror for testcard_grid; the rest is how the halved chroma is spread
	// over the pixels. Against ffmpeg: no difference for the grey picture and
	// the JPEG 2000 one, 95 dB in 4:4:4, where no chroma has to be spread.
	const HEVC = "heif_1;libde265_1;yuvrgb_1";
	[
		["example_flower_hevc.heif", HEVC, "an HEVC picture with a crop", "example_flower_hevc_yuvrgb"],
		["example.heic", HEVC, "an HEVC picture in limited range"],
		["testcard_grid.heic", HEVC, "four tiles, cropped, rotated and mirrored"],
		["testcard_10bit_422.heic", HEVC, "a 10-bit 4:2:2 picture"],
		["testcard_444_full.heic", HEVC, "a 4:4:4 picture in full range"],
		["testcard_grey.heic", HEVC, "a grey picture"],
		["example_flower_jpeg.heif", "heif_1;libjpeg_1", "a JPEG picture"],
		["example_flower_j2k.heif", "heif_1;openjpeg_1", "a JPEG 2000 picture"],
	].forEach(([file, filters, what, reference]) => {
		it('should decode ' + file + ': ' + what, (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER,
				filters,
				TS + "heif/" + file,
				TS + "out/heif/" + (reference || file.replace(/\.[^.]*$/, "")) + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
