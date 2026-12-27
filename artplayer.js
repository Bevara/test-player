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
	const MP4 = { src: "H264V_AACA.m4v", filters: "isobmff_1;openh264_1;libfaad_1", targets: [20, 6, 31], again: 12 };
	// AVI: up to avidmx 1.0.13 the picture jumped and kept the old time; the MP3 was
	// silent after a seek, the demuxer having skipped it to its end. libmad 1.0.15 also
	// sent first a frame of the position left: the outputs waited for its clock.
	const AVI = { src: "xvid/Big_Buck_Bunny_Trailer_400p.avi", filters: "avidmx_1;libxvid_1;libmad_1", targets: [20, 6, 29], again: 12, sound: true };

	// what goes to the speakers, listened to on its way
	const listen = () => {
		const connect = AudioNode.prototype.connect;
		let analyser = null;
		AudioNode.prototype.connect = function (to, ...rest) {
			if (to instanceof AudioDestinationNode) {
				analyser = this.context.createAnalyser();
				connect.call(this, analyser);
			}
			return connect.call(this, to, ...rest);
		};
		return {
			silent: () => {
				if (!analyser) return true;
				// no click in this page: Chrome holds the sound back unless it is started
				// with --autoplay-policy=no-user-gesture-required
				if (analyser.context.state !== 'running') return false;
				const samples = new Float32Array(analyser.fftSize);
				analyser.getFloatTimeDomainData(samples);
				return !samples.some((s) => Math.abs(s) > 0.0005);
			},
			stop: () => { AudioNode.prototype.connect = connect; }
		};
	};

	const seeks = (source, noloop) => async function () {
		this.timeout(60000);
		const probe = document.createElement('canvas');
		if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return this.skip();
		const solver = "mm_solver_1.0.19";
		// the build of the player makes neither this tag, which is built from ArtPlayer, nor
		// this version of the solver: where nobody put them in dist (Jenkins), the published
		// tag, solver and filters are tested
		const built = "http://localhost:9876/base/build/dist/";
		const published = "https://registry.bevara.ddns.net/accessors/";
		const has = async (file) => (await fetch(built + file, { method: "HEAD" })).ok;
		const dist = await has("art-player_1.js") && await has(solver + ".js") ? built : published;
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
		el.setAttribute("src", TS + source.src);
		el.setAttribute("using", solver);
		el.setAttribute("with", source.filters);
		el.setAttribute("script-directory", dist);
		el.setAttribute("style", "width: 320px; height: 180px");
		if (noloop) el.setAttribute("noloop", "");
		const speakers = listen();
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
			if (source.sound) await until(`sound from ${target}`, 2000, () => !speakers.silent());
		};
		try {
			await until('start', 20000, () => el.readyState === 4 && el.duration > 0);
			// the first one is forward: 15 s and more before
			for (const target of source.targets) await seek(target, 3000);
			let ended = false;
			await until('end', 10000, async () => {
				const time = await reported();
				ended = noloop ? el.ended : time >= 0 && time < 5;
				return ended;
			});
			await seek(source.again, noloop ? 10000 : 3000);
		} finally {
			speakers.stop();
			(host || el).remove();
		}
	};

	it('should seek while playing, and once the source loops', seeks(MP4, false));
	it('should seek while playing, and once the source is over', seeks(MP4, true));
	it('should seek in an AVI, picture and sound', seeks(AVI, false));
});
