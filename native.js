describe('#native', () => {
	// A tag with "registry" and without "force" leaves the source to the browser
	// when the browser reads it. Chrome reads an MP4 that holds AV2 and Opus: it
	// plays the sound, says nothing of the video it left out, and videoWidth is
	// 0 - as for a file that only holds sound. The tag believed the browser: the
	// video element had no picture, the canvas stayed blank.
	//
	// Now the header of the file tells the two apart (webinterface/
	// VideoTrack.ts). What is checked: the solver gives the picture of a file
	// that has one, in both tags, and a file without a video track stays with
	// the browser. The file without a video track is the same AV2 file, its
	// video track renamed: what the browser gives of the two is the same.
	//
	// The tags name the registry for what it changes in them, and find their
	// solver and filters in script-directory, which comes first.
	const AV2 = TS + "AV2/bbb_640x360_30fps.mp4";
	const THEORA = TS + "ogv/Big_Buck_Bunny_Trailer_400p.ogv";
	const AV2_FILTERS = "isobmff_1;libdav2d_1;mp4mx_1;libx264_1;libopus_1;libopusenc_1";

	// The cleanup of test.js finds the tags by their "is" attribute, which
	// createElement() does not write. A canvas left in the page would be drawn
	// on in place of the next one: the solver looks for the id "canvas".
	const tags = [];
	afterEach(() => tags.splice(0).forEach((el) => el.remove()));

	function create_native_tag(tag, source, with_attribute) {
		const el = document.createElement(tag, { "is": "universal-" + tag + "_1" });
		el.setAttribute(tag === "canvas" ? "data-url" : "src", source);
		el.setAttribute("registry", "https://registry.bevara.ddns.net");
		el.setAttribute("script-directory", location.origin + "/base/build/dist/");
		el.setAttribute("using", SOLVER);
		el.setAttribute("with", with_attribute);
		el.muted = true;
		document.body.appendChild(el);
		tags.push(el);
		return el;
	}

	const event = (el, name) => new Promise((resolve, reject) => {
		el.addEventListener(name, resolve, { once: true });
		el.addEventListener("error", () => reject(new Error(el.error && el.error.message)), { once: true });
	});

	async function expectPicture(source, with_attribute, width, height) {
		const el = create_native_tag("video", source, with_attribute);
		const played = await el.decodingPromise;
		if (el.src !== played) throw new Error("the element does not play what the tag gives");
		if (!el.videoWidth) await event(el, "loadedmetadata");
		expect([el.videoWidth, el.videoHeight]).to.deep.equal([width, height]);
	}

	/* The AV2 file with its video track taken out: a box of type "free" is
	 * skipped. */
	async function soundOnly() {
		const bytes = new Uint8Array(await (await fetch(AV2)).arrayBuffer());
		const find = (name, from) => {
			for (let i = from; i < bytes.length; i++) {
				if ([...name].every((c, k) => bytes[i + k] === c.charCodeAt(0))) return i;
			}
			throw new Error("no " + name);
		};
		let trak = find("trak", 0);
		while (String.fromCharCode(...bytes.subarray(find("hdlr", trak) + 12).subarray(0, 4)) !== "vide") trak = find("trak", trak + 4);
		bytes.set([..."free"].map(c => c.charCodeAt(0)), trak);
		return URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
	}

	it('should show the picture of an MP4 of which the browser only reads the sound (AV2 and Opus)', async () => {
		await expectPicture(AV2, AV2_FILTERS, 640, 360);
	}).timeout(60000);

	it('should show the picture of an Ogg file of which the browser only reads the sound (Theora and Vorbis)', async () => {
		await expectPicture(THEORA, "ogg_1;theora_1;vorbis_1;mp4mx_1;libx264_1;libopusenc_1", 720, 400);
	}).timeout(120000);

	it('should leave an MP4 without a video track to the browser', async () => {
		const source = await soundOnly();
		const el = create_native_tag("video", source, AV2_FILTERS);
		expect(await el.decodingPromise).to.equal(source);
		expect(el.native).to.equal(true);
		expect(el.duration).to.be.closeTo(9.6, 0.1);
		URL.revokeObjectURL(source);
	}).timeout(20000);

	it('should leave an Ogg file that holds sound only to the browser', async () => {
		const source = TS + "opus/ehren-paper_lights-96.opus";
		const el = create_native_tag("video", source, "ogg_1;libopus_1;mp4mx_1");
		expect(await el.decodingPromise).to.equal(source);
		expect(el.native).to.equal(true);
	}).timeout(20000);

	it('should leave the sound of an MP4 that has a video to the browser in an <audio>', async () => {
		const el = create_native_tag("audio", AV2, "isobmff_1;libopus_1");
		expect(await el.decodingPromise).to.equal(AV2);
		expect(el.native).to.equal(true);
	}).timeout(20000);

	it('should draw on a canvas the picture of an MP4 of which the browser only reads the sound', async function () {
		// the solver draws with WebGL, which karma's ChromeHeadless does not offer
		const probe = document.createElement("canvas");
		if (!probe.getContext("webgl2") && !probe.getContext("webgl")) this.skip();
		const el = create_native_tag("canvas", AV2, AV2_FILTERS);
		// WebGL may empty its buffer once the page has shown it: kept, to be read
		el.getContext = (type, attributes) =>
			HTMLCanvasElement.prototype.getContext.call(el, type, { ...attributes, preserveDrawingBuffer: true });
		const copy = document.createElement("canvas");
		copy.width = 64;
		copy.height = 36;
		const context = copy.getContext("2d", { willReadFrequently: true });
		const end = performance.now() + 25000;
		for (;;) {
			// a picture, not one flat colour
			context.drawImage(el, 0, 0, 64, 36);
			const levels = new Set(context.getImageData(0, 0, 64, 36).data.filter((v, i) => i % 4 === 1));
			if (levels.size > 20) break;
			if (performance.now() > end) throw new Error("the canvas stayed blank" + (el.native ? ", left to the browser" : ""));
			await new Promise(resolve => setTimeout(resolve, 20));
		}
	}).timeout(60000);

	it('should leave a canvas whose source holds sound only to the browser', async () => {
		const source = await soundOnly();
		const el = create_native_tag("canvas", source, AV2_FILTERS);
		expect(await el.decodingPromise).to.equal(source);
		expect(el.native).to.equal(true);
		URL.revokeObjectURL(source);
	}).timeout(20000);
});
