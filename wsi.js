// The slides of digital microscopes, shown whole by the wsi filter: Aperio
// (.svs), Hamamatsu (.ndpi) and Zeiss (.czi). It opens the files and puts the tiles
// together; the decoder of their format is another filter. The signals, their origins and their
// licences are in test_signals/tools/gen_wsi_samples.py.
//
// The references do not come from the filter: OpenSlide read the first four and
// Zeiss's own library the last two, and the same script reduced them to 2048
// pixels. The filter computes with 32-bit numbers and the script with 64: a pixel
// in 20,000 at most is rounded to the next level, hence a tolerance of one.
describe('wsi', () => {
	const pixels = (url) => fetch(url)
		.then((r) => r.blob())
		.then((blob) => createImageBitmap(blob))
		.then((bitmap) => {
			const canvas = document.createElement('canvas');
			canvas.width = bitmap.width;
			canvas.height = bitmap.height;
			const ctx = canvas.getContext('2d');
			ctx.drawImage(bitmap, 0, 0);
			return ctx.getImageData(0, 0, bitmap.width, bitmap.height);
		});

	const draw = (file, decoder) => {
		const el = document.createElement('img', { is: 'universal-img_1' });
		el.setAttribute('src', TS + 'WSI/' + file);
		el.setAttribute('using', SOLVER_MINIMAL);
		el.setAttribute('with', 'wsi_1;' + decoder);
		el.setAttribute('script-directory', 'http://localhost:9876/base/build/dist/');
		el.setAttribute('out', 'rgb');
		el.setAttribute('test', '');
		document.body.appendChild(el);
		return el.decodingPromise.then(pixels).finally(() => el.remove());
	};

	const cases = [
		['aperio_jpeg.svs', 'libjpeg_1', 'an Aperio slide in JPEG'],
		['aperio_j2k.svs', 'openjpeg_1', 'an Aperio slide in JPEG 2000'],
		['aperio_pyramid.svs', 'libjpeg_1', 'an Aperio slide kept at two sizes, without its label'],
		['hamamatsu.ndpi', 'libjpeg_1', 'a Hamamatsu slide'],
		['zeiss_brightfield.czi', 'libjxr_1', 'a Zeiss slide in JPEG XR, from its overview'],
		['zeiss_fluorescence.czi', 'libjxr_1', 'four stains of a Zeiss slide, two scenes, the middle focal plane'],
	];

	cases.forEach(([file, decoder, label]) => {
		it('should show ' + label, () => Promise.all([
			draw(file, decoder),
			pixels(TS + 'out/wsi/' + file.replace('.', '_') + '.png'),
		]).then(([got, expected]) => {
			if (got.width !== expected.width || got.height !== expected.height)
				throw new Error(`${got.width}x${got.height}, expected ${expected.width}x${expected.height}`);
			let worst = 0, differ = 0;
			for (let i = 0; i < got.data.length; i++) {
				const d = Math.abs(got.data[i] - expected.data[i]);
				if (d) differ++;
				if (d > worst) worst = d;
			}
			if (worst > 1 || differ > got.data.length / 5000)
				throw new Error(`${differ} samples differ, by up to ${worst}`);
		})).timeout(60000);
	});
});
