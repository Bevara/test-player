// OpenVDB, the sparse volumes of visual effects, drawn as a picture. The signals
// come from test_signals/tools/gen_vdb_samples.cc, that writes them with OpenVDB
// itself, and between them have both compressions, half precision, two grids in
// one file, a level set and points.
//
// The reader was compared with OpenVDB 13 on 380 files of random grids of every
// type it reads: the same values, voxel by voxel. The references are what the
// pipeline draws, looked at by eye: no other program draws with the same light.
// Rounding differs from one processor to the next, hence a PSNR rather than
// equal pixels.
describe('openvdb', () => {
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
		el.setAttribute('src', TS + 'VDB/' + file);
		el.setAttribute('using', solver);
		el.setAttribute('with', modules);
		el.setAttribute('script-directory', 'http://localhost:9876/base/build/dist/');
		el.setAttribute('out', 'rgb');
		el.setAttribute('test', '');
		document.body.appendChild(el);
		return el.decodingPromise.then(pixels).finally(() => el.remove());
	};

	const cases = [
		['smoke', () => SOLVER_MINIMAL, 'smoke'],
		['fire', () => SOLVER_MINIMAL, 'a fire, from its density and its temperature'],
		['knot', () => SOLVER_MINIMAL, 'a surface given as a distance'],
		['points', () => SOLVER, 'points, with the full solver'],
	];

	cases.forEach(([name, solver, what]) => {
		it('should draw ' + what, () => Promise.all([
			draw(solver(), 'openvdb_1', name + '.vdb'),
			pixels(TS + 'out/openvdb/' + name + '.png'),
		]).then(([got, ref]) => {
			if (got.width !== ref.width || got.height !== ref.height)
				throw new Error(got.width + 'x' + got.height + ' instead of ' + ref.width + 'x' + ref.height);
			let sum = 0;
			for (let i = 0; i < ref.data.length; i++)
				sum += (got.data[i] - ref.data[i]) ** 2;
			/* the fourth value of a pixel is always 255 */
			const psnr = 10 * Math.log10(255 * 255 * ref.data.length * 0.75 / Math.max(sum, 1e-9));
			if (!(psnr >= 45))
				throw new Error(psnr.toFixed(1) + ' dB instead of 45');
		})).timeout(60000);
	});
});
