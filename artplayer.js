describe('#art-player', () => {
	// Seeking in <canvas is="art-player_1">. Up to mm_solver_1.0.18 the outputs
	// kept the clock of the position they left: a seek forward froze the picture for as
	// long as playing up to the target would have taken, and the player showed the old
	// time again after 2 s. A source that looped no longer gave its position, and one
	// that did not loop could not be sought once over.
	//
	// The time read is the one the solver reports for the frame or the sound it
	// presents, not the one asked for: canvas.properties(), not canvas.currentTime.
	// The canvas draws with WebGL: skipped without it (run_test.mjs --gpu).
	const seeks = (noloop) => async function () {
		this.timeout(60000);
		const probe = document.createElement('canvas');
		if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return this.skip();
		const dist = "http://localhost:9876/base/build/dist/";
		if (!customElements.get('art-player_1')) {
			await new Promise((resolve, reject) => {
				const script = document.createElement('script');
				script.src = dist + "art-player_1.js";
				script.onload = resolve;
				script.onerror = () => reject(new Error('art-player_1.js does not load'));
				document.head.appendChild(script);
			});
		}
		const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));
		const el = document.createElement('canvas', { "is": "art-player_1" });
		el.setAttribute("src", TS + "H264V_AACA.m4v");
		el.setAttribute("using", "mm_solver_1.0.19");
		el.setAttribute("with", "isobmff_1;openh264_1;libfaad_1");
		el.setAttribute("script-directory", dist);
		el.setAttribute("style", "width: 320px; height: 180px");
		if (noloop) el.setAttribute("noloop", "");
		document.body.appendChild(el);
		const host = el.closest('.art-player-host');
		const until = async (what, ms, test) => {
			const start = performance.now();
			while (!await test()) {
				if (performance.now() - start > ms) throw new Error(`${what}: not within ${ms} ms, at ${el.currentTime.toFixed(2)} s`);
				await pause(50);
			}
		};
		const reported = async () => {
			try { return (await el.properties(['currentTime'])).currentTime; } catch (e) { return -1; }
		};
		const seek = async (target, ms) => {
			el.art.currentTime = target;
			await until(`seek to ${target}`, ms, async () => Math.abs(await reported() - target) < 1);
			await until(`playing on from ${target}`, 3000, async () => {
				const time = await reported();
				return time > target + 0.5 && time < target + 4 && Math.abs(el.currentTime - time) < 1;
			});
		};
		try {
			await until('start', 20000, () => el.readyState === 4 && el.duration > 0);
			await seek(20, 3000);	// the first one, forward: 15 s and more before
			await seek(6, 3000);
			await seek(31, 3000);
			let ended = false;
			await until('end', 10000, async () => {
				const time = await reported();
				ended = noloop ? el.ended : time >= 0 && time < 5;
				return ended;
			});
			await seek(12, noloop ? 10000 : 3000);
		} finally {
			(host || el).remove();
		}
	};

	it('should seek while playing, and once the source loops', seeks(false));
	it('should seek while playing, and once the source is over', seeks(true));
});
