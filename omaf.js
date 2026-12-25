describe('#omaf', () => {
	// 360-degree video in OMAF (ISO/IEC 23090-2): isobmff reads the projection,
	// the region-wise packing, the rotation and the stereo layout, and the
	// compositor of mm_solver_1.0.11 maps the regions on the sphere. Up to 1.0.10
	// they were ignored: a plain equirectangular video was shown in 360, the others
	// flat or wrong.
	//
	// The signals and the reference come from test_signals/tools/gen_omaf_samples.py.
	// Every file holds the same scene, defined on the sphere, so all of them must
	// show the same view. No file made by another tool was available: what is
	// checked is that the player and the generator read the standard alike.
	// These draw with WebGL, see create_canvas_view_test in test.js.
	const view = (file) => function (done) {
		this.timeout(60000);
		create_canvas_view_test(this, SOLVER, "isobmff_1;libde265_1", TS + "OMAF/" + file, TS + "out/omaf/front.png", 24, done);
	};

	it('should show an equirectangular video', view("erp.mp4"));
	it('should show an equirectangular video packed by regions', view("erp-rwpk.mp4"));
	it('should show a cube map', view("cmp.mp4"));
	it('should show a cube map packed by regions, turned, with guard bands', view("cmp-rwpk.mp4"));
	it('should show one view of a stereo video', view("erp-stereo.mp4"));
	// Viewport-dependent: sixteen tracks hold a tile each, two more only refer to them.
	it('should show a picture built from the tiles of other tracks', view("erp-viewport.mp4"));

	// Up to 1.0.10 the session of an interactive canvas outlived its element, and
	// kept the main thread of the page busy for good. The page is free when it
	// answers its own messages without delay: 2 % of the time lost once the canvas is
	// gone, 96 % or more before the correction.
	const removal = (wait) => async function () {
		this.timeout(60000);
		const probe = document.createElement('canvas');
		if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return this.skip();

		const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));
		const lost = (ms) => new Promise(resolve => {
			const channel = new MessageChannel(), start = performance.now();
			let last = start, sum = 0;
			channel.port1.onmessage = () => {
				const now = performance.now();
				sum += Math.max(0, now - last - 1);
				last = now;
				if (now - start < ms) return channel.port2.postMessage(0);
				channel.port1.close();
				resolve(100 * sum / (now - start));
			};
			channel.port2.postMessage(0);
		});

		const errors = [];
		const onError = (e) => errors.push(e.message);
		window.addEventListener('error', onError);
		const el = document.createElement('canvas', { "is": "universal-canvas_1" });
		el.setAttribute("data-url", TS + "OMAF/erp.mp4");
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", "isobmff_1;libde265_1");
		el.setAttribute("interactive", "");
		el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
		document.body.appendChild(el);
		await pause(wait);
		el.remove();
		await pause(3000);
		const busy = await lost(2000);
		window.removeEventListener('error', onError);
		console.log(`${busy.toFixed(0)} % of the time lost after the removal`);
		if (errors.length) throw new Error(errors.join('; '));
		if (busy > 40) throw new Error(`the page is still busy ${busy.toFixed(0)} % of the time`);
	};

	it('should leave the page free once the canvas is removed', removal(4000));
	it('should start nothing when the canvas is removed while loading', removal(50));
});
