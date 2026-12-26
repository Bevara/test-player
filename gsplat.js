// 3D Gaussian splats, drawn by the gsplat filter. The two scenes are the samples
// of Niantic's SPZ library (MIT), cut around their subject and thinned by
// test_signals/tools/gen_gsplat_samples.py.
//
// The references do not come from the filter: splat-transform (PlayCanvas, MIT)
// drew them on a GPU, from the same point of view. The filter was between 61 and
// 65 dB from them, and 55 dB for .splat, whose rotations on 8 bits the two tools
// do not read in the same way (128 is zero here, as in the viewer that made the
// format). Hence a PSNR rather than equal pixels.
describe('gsplat', () => {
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

	const draw = (solver, modules, file) => {
		const el = document.createElement('img', { is: 'universal-img_1' });
		el.setAttribute('src', TS + 'GSPLAT/' + file);
		el.setAttribute('using', solver);
		el.setAttribute('with', modules);
		el.setAttribute('script-directory', 'http://localhost:9876/base/build/dist/');
		el.setAttribute('out', 'rgb');
		el.setAttribute('test', '');
		document.body.appendChild(el);
		return el.decodingPromise.then(pixels).finally(() => el.remove());
	};

	const cases = [
		['lizard_v2.spz', 60, 'SPZ version 2 (gzip), harmonics of degree 3'],
		['lizard_v3.spz', 60, 'SPZ version 3, finer rotations'],
		['lizard_v4.spz', 60, 'SPZ version 4 (zstd)'],
		['raccoons_sh1.spz', 58, 'SPZ trained with anti-aliasing'],
		['raccoons.splat', 52, '.splat'],
		['raccoons.ply', 58, 'PLY, recognised by its header'],
		['lizard_packed.ply', 60, 'PLY packed by PlayCanvas'],
	];

	const check = (solver, modules, file, atLeast) => Promise.all([
		draw(solver, modules, file),
		pixels(TS + 'out/gsplat/' + file.replace('.', '_') + '.png'),
	]).then(([got, expected]) => {
		if (got.width !== expected.width || got.height !== expected.height)
			throw new Error(`${got.width}x${got.height}, expected ${expected.width}x${expected.height}`);
		let sum = 0;
		for (let i = 0; i < got.data.length; i++)
			if (i % 4 !== 3) sum += (got.data[i] - expected.data[i]) ** 2;
		const psnr = sum ? 10 * Math.log10(65025 / (sum / (got.data.length * 3 / 4))) : 99;
		console.log(`gsplat: ${psnr.toFixed(1)} dB for ${file}`);
		if (psnr < atLeast) throw new Error(`${file}: ${psnr.toFixed(1)} dB, expected ${atLeast}`);
	});

	cases.forEach(([file, atLeast, label]) => {
		it('should draw ' + label, () => check(SOLVER_MINIMAL, 'gsplat_1', file, atLeast)).timeout(60000);
	});

	// mesh3d takes any PLY by its extension: the splats must still come here.
	it('should take the PLY of splats before mesh3d', () => check(SOLVER, 'mesh3d_1;gsplat_1', 'raccoons.ply', 58)).timeout(60000);
});
