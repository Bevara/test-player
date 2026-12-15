describe('#libbasis', () => {
	// Basis Universal textures, decoded by Binomial's transcoder (v2.50), first
	// image only (mipmap level 0, layer 0, face 0), alpha dropped; HDR shown at
	// exposure 0, clamped to [0, 1] then the sRGB curve.
	//
	// The signals are test_signals/KTX2/, written by basisu itself from
	// Freedom.png (LDR) and OpenEXR's Desk.exr (HDR), on one thread so that
	// tools/gen_basis_samples.sh remakes them byte for byte.
	//
	// Basis formats have no second decoder of their own, but each transcodes
	// losslessly to a standard GPU block format, which does:
	// tools/check_basis_samples.py decodes those transcodes independently and
	// finds the filter's output identical, pixel for pixel - UASTC 4x4 to
	// ARM's astcenc in linear mode, ASTC LDR and XUASTC to astcenc in sRGB
	// mode, ETC1S to an ETC1 decoder written from the Khronos specification,
	// XUBC7 to bcdec, and the three HDR formats to astcenc's half floats.
	// The one exception is XUASTC 12x12, where the file asks for Basis'
	// deblocking filter: without it the transcode equals astcenc, and the
	// filter changes 18351 pixels by 4.9 on average. The references are the
	// pipeline outputs, and the native build gives them too.
	const cases = [
		['testcard_etc1s.ktx2', 'ETC1S'],
		['testcard_etc1s.basis', 'ETC1S, .basis file'],
		['testcard_etc1s_mipmap.ktx2', 'ETC1S with mipmaps'],
		['testcard_etc1s_alpha.ktx2', 'ETC1S with alpha'],
		['testcard_uastc.ktx2', 'UASTC LDR 4x4'],
		['testcard_uastc.basis', 'UASTC LDR 4x4, .basis file'],
		['testcard_astc_6x6.ktx2', 'ASTC LDR 6x6'],
		['testcard_xuastc_6x6.ktx2', 'XUASTC LDR 6x6'],
		['testcard_xuastc_12x12.ktx2', 'XUASTC LDR 12x12, deblocked'],
		['testcard_xubc7.ktx2', 'XUBC7'],
		['desk_uastc_hdr.ktx2', 'UASTC HDR 4x4'],
		['desk_astc_hdr_6x6.ktx2', 'ASTC HDR 6x6'],
		['desk_uastc_hdr_6x6i.ktx2', 'UASTC HDR 6x6'],
	];

	cases.forEach(([signal, label]) => {
		const ref = signal.replace('.', '_');
		it('should decode ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				"mm_solver_minimal_1.0.1",
				"libbasis_1",
				TS + "KTX2/" + signal,
				TS + "out/libbasis/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
