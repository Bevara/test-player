describe('#simpleimg', () => {
	// Pixel comparison rather than create_test's byte hash: PNG output is not
	// byte-reproducible across runs even when the decoded image is identical
	// (see create_pixel_test in test.js).
	//
	// These decoders are written in-tree (filters/simpleimg/simpleimg.c), so
	// they were checked twice against Pillow, which also wrote the samples:
	// once natively, compiling simpleimg.c on the host, and once through the
	// full pipeline. All ten files came out pixel-identical both times, so the
	// references below are the pipeline outputs, saved as the chain
	// produced them.
	//
	// One caveat, recorded in simpleimg.c as well: XBM's bit polarity here
	// follows Pillow, where a set bit is white. No second XBM decoder was
	// available to arbitrate, and some tools read a set bit as the foreground.
	const cases = [
		['PCX/testcard_24bpp.pcx', 'pcx24', 'PCX 24-bit RLE'],
		['PCX/testcard_8bpp.pcx', 'pcx8', 'PCX 8-bit palettised'],
		['TGA/testcard_24bpp.tga', 'tga', 'TGA 24-bit uncompressed'],
		['TGA/testcard_24bpp_rle.tga', 'tgarle', 'TGA 24-bit RLE'],
		['SGI/testcard_rgb.sgi', 'sgirgb', 'SGI RGB'],
		['SGI/testcard_gray.sgi', 'sgigray', 'SGI greyscale'],
		['PNM/testcard.ppm', 'ppm', 'PPM (P6)'],
		['PNM/testcard.pgm', 'pgm', 'PGM (P5)'],
		['PNM/testcard.pbm', 'pbm', 'PBM (P4)'],
		['XBM/testcard.xbm', 'xbm', 'XBM'],

		// Added with simpleimg 1.0.10. These signals come from
		// test_signals/tools/gen_simpleimg_samples.py: ffmpeg wrote the PAM,
		// XWD, Sun Raster, WBMP and Radiance files, the script itself the two
		// XPM files and the bottom-up Radiance file, which no tool at hand
		// writes. tools/check_simpleimg_samples.py compares the decoders,
		// built natively, with ffmpeg's for all six formats and with Pillow's
		// for Sun Raster and the one-character XPM: identical pixel for pixel
		// everywhere, except the 16-bit PAM, within 1 of ffmpeg (simpleimg
		// rounds v * 255 / 65535, swscale keeps the high byte). Radiance HDR
		// is compared on ffmpeg's floats, brought to 8 bits with the sRGB
		// curve, as an image viewer shows the file at exposure 0. The
		// references are the pipeline outputs, and the native decoders give
		// them too.
		['PAM/testcard_rgb.pam', 'pam_testcard_rgb', 'PAM RGB'],
		['PAM/testcard_rgb_alpha.pam', 'pam_testcard_rgb_alpha', 'PAM RGB_ALPHA'],
		['PAM/testcard_grayscale.pam', 'pam_testcard_grayscale', 'PAM GRAYSCALE'],
		['PAM/testcard_blackandwhite.pam', 'pam_testcard_blackandwhite', 'PAM BLACKANDWHITE'],
		['PAM/testcard_rgb48.pam', 'pam_testcard_rgb48', 'PAM 16-bit RGB'],
		['XPM/testcard_cpp1.xpm', 'xpm_testcard_cpp1', 'XPM, one character a pixel'],
		['XPM/testcard_cpp2.xpm', 'xpm_testcard_cpp2', 'XPM, two characters a pixel, X11 colour names'],
		['XWD/testcard_rgb24.xwd', 'xwd_testcard_rgb24', 'XWD TrueColor 24-bit'],
		['XWD/testcard_bgra.xwd', 'xwd_testcard_bgra', 'XWD TrueColor 32-bit'],
		['XWD/testcard_rgb565.xwd', 'xwd_testcard_rgb565', 'XWD TrueColor 16-bit'],
		['XWD/testcard_pal8.xwd', 'xwd_testcard_pal8', 'XWD PseudoColor'],
		['XWD/testcard_gray.xwd', 'xwd_testcard_gray', 'XWD StaticGray'],
		['XWD/testcard_mono.xwd', 'xwd_testcard_mono', 'XWD 1-bit'],
		['SUN/testcard_bgr24.ras', 'sun_testcard_bgr24', 'Sun Raster 24-bit'],
		['SUN/testcard_bgr24_rle.ras', 'sun_testcard_bgr24_rle', 'Sun Raster 24-bit byte-encoded'],
		['SUN/testcard_pal8_rle.ras', 'sun_testcard_pal8_rle', 'Sun Raster 8-bit colour map'],
		['SUN/testcard_gray.ras', 'sun_testcard_gray', 'Sun Raster greyscale'],
		['SUN/testcard_mono.ras', 'sun_testcard_mono', 'Sun Raster 1-bit'],
		['WBMP/testcard.wbmp', 'wbmp_testcard', 'WBMP'],
		['HDR/testcard.hdr', 'hdr_testcard', 'Radiance HDR, run-length encoded'],
		['HDR/testcard_flat_bottomup.hdr', 'hdr_testcard_flat_bottomup', 'Radiance HDR, flat, bottom-up'],
		['HDR/desk.hdr', 'hdr_desk', 'Radiance HDR photograph'],
	];

	cases.forEach(([signal, ref, label]) => {
		it('should decode ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"simpleimg_1",
				TS + signal,
				TS + "out/simpleimg/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
