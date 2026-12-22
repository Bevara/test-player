/* metadata() of the universal tags: what the file says of itself.
 *
 * The expected values do not come from the player. For DICOM they are the
 * ones pydicom 3.0.2 reads (Dataset.to_json_dict()), for camera RAW the ones Pillow 10.4.0 does
 * (Exif.load on the file, a TIFF parser that shares nothing with LibRaw);
 * rational values are given as n / d, as in the file.
 *
 * DICOM/meta_*.dcm and RAW/meta_gps.dng come from tools/gen_dicom_metadata_samples.py
 * and tools/gen_raw_metadata_sample.py of test_signals: the people, the places
 * and the devices in them are invented. */
/* what pydicom reads in DICOM/meta_utf8.dcm, an empty value being null, and
 * an empty sequence without Value, as in PS3.18 */
const META_UTF8 = {
	"00080005": {"vr": "CS", "Value": ["ISO_IR 192"]},
	"00080008": {"vr": "CS", "Value": ["ORIGINAL", "PRIMARY", "AXIAL"]},
	"00080016": {"vr": "UI", "Value": ["1.2.840.10008.5.1.4.1.1.2"]},
	"00080018": {"vr": "UI", "Value": ["1.2.826.0.1.3680043.8.498.12198302899418351674041112419185594855"]},
	"00080020": {"vr": "DA", "Value": ["20260101"]},
	"00080022": {"vr": "DA", "Value": ["20260102"]},
	"00080023": {"vr": "DA", "Value": ["20260102"]},
	"00080030": {"vr": "TM", "Value": ["080000"]},
	"00080032": {"vr": "TM", "Value": ["093015.250000"]},
	"00080033": {"vr": "TM", "Value": ["0931"]},
	"00080060": {"vr": "CS", "Value": ["CT"]},
	"00080070": {"vr": "LO", "Value": ["Fabrique \"Imaginaire\" & Cie"]},
	"00080080": {"vr": "LO", "Value": ["Hôpital des Exemples"]},
	"00080081": {"vr": "ST", "Value": ["1, rue de l’Essai\r\nVilleneuve \\ Test"]},
	"00080090": {"vr": "PN"},
	"00080201": {"vr": "SH", "Value": ["+0100"]},
	"00081030": {"vr": "LO", "Value": ["Étude <fictive>"]},
	"00081048": {"vr": "PN", "Value": [{"Alphabetic": "Un^Docteur"}, {"Alphabetic": "Deux^Docteure"}]},
	"00081090": {"vr": "LO", "Value": ["Modèle Ω-3"]},
	"00081140": {"vr": "SQ", "Value": [{"00081155": {"vr": "UI", "Value": ["1.2.826.0.1.3680043.8.498.26561534963469487355957772674528493679"]}, "0040A170": {"vr": "SQ", "Value": [{"00080100": {"vr": "SH", "Value": ["X-1"]}, "00080102": {"vr": "SH", "Value": ["99TEST"]}, "00080104": {"vr": "LO", "Value": ["Région “inventée”"]}}]}}, {}]},
	"00082218": {"vr": "SQ"},
	"00089007": {"vr": "CS", "Value": ["ORIGINAL", null, "NONE"]},
	"00100010": {"vr": "PN", "Value": [{"Alphabetic": "Dupré^Zoé^^Dr", "Ideographic": "山田^花子", "Phonetic": "やまだ^はなこ"}]},
	"00100020": {"vr": "LO", "Value": ["INVENTED-0001"]},
	"00100030": {"vr": "DA", "Value": ["19800229"]},
	"00100040": {"vr": "CS", "Value": ["F"]},
	"00101010": {"vr": "AS", "Value": ["045Y"]},
	"00101020": {"vr": "DS", "Value": [1.68]},
	"00101030": {"vr": "DS", "Value": [61.5]},
	"00104000": {"vr": "LT", "Value": ["Première ligne\n\tdeuxième ligne\\fin"]},
	"00180060": {"vr": "DS", "Value": [120.0]},
	"00186020": {"vr": "SL", "Value": [-100000]},
	"0018605A": {"vr": "FL", "Value": [1.0]},
	"00189073": {"vr": "FD", "Value": [0.1]},
	"00189461": {"vr": "FL", "Value": [0.10000000149011612, -2.5]},
	"0020000D": {"vr": "UI", "Value": ["1.2.826.0.1.3680043.8.498.79081245492069036137611758292420349150"]},
	"0020000E": {"vr": "UI", "Value": ["1.2.826.0.1.3680043.8.498.85231254148334364272611476046405851583"]},
	"00200013": {"vr": "IS", "Value": [7]},
	"00200032": {"vr": "DS", "Value": [-90.0, 15.0, 3.0]},
	"00280002": {"vr": "US", "Value": [1]},
	"00280004": {"vr": "CS", "Value": ["MONOCHROME2"]},
	"00280009": {"vr": "AT", "Value": ["00181063"]},
	"00280010": {"vr": "US", "Value": [48]},
	"00280011": {"vr": "US", "Value": [64]},
	"00280030": {"vr": "DS", "Value": [0.3515625, 0.3515625]},
	"00280100": {"vr": "US", "Value": [16]},
	"00280101": {"vr": "US", "Value": [12]},
	"00280102": {"vr": "US", "Value": [11]},
	"00280103": {"vr": "US", "Value": [0]},
	"00280106": {"vr": "US", "Value": [0]},
	"00280107": {"vr": "US", "Value": [4095]},
	"00281050": {"vr": "DS", "Value": [2048.0, 1024.0]},
	"00281051": {"vr": "DS", "Value": [4096.0, 512.0]},
	"00283010": {"vr": "SQ", "Value": [{"00283002": {"vr": "US", "Value": [1024, 0, 16]}, "00283003": {"vr": "LO", "Value": ["rampe"]}}]},
	"00290010": {"vr": "LO", "Value": ["BEVARA TEST"]},
	"00291001": {"vr": "LO", "Value": ["privé"]},
	"00291002": {"vr": "US", "Value": [42]},
};

/* the text elements pydicom reads in the files of other character sets */
const CHARSETS = {
	latin1: {
		"00080070": ["Gerätebau Ähnlich"],
		"00100010": [{"Alphabetic": "Müller^Jürgen"}],
		"00100020": ["INVENTED-0001"],
	},
	cyrillic: {
		"00080070": ["Завод Пример"],
		"00100010": [{"Alphabetic": "Иванова^Анна"}],
		"00100020": ["INVENTED-0001"],
	},
	japanese: {
		"00081048": [{"Alphabetic": "Suzuki", "Ideographic": "鈴木"}, {"Alphabetic": "Tanaka", "Ideographic": "田中"}],
		"00100010": [{"Alphabetic": "Yamada^Tarou", "Ideographic": "山田^太郎", "Phonetic": "やまだ^たろう"}],
		"00100020": ["INVENTED-0001"],
	},
	japanese_kana: {
		"00100010": [{"Alphabetic": "ﾔﾏﾀﾞ^ﾀﾛｳ", "Ideographic": "山田^太郎", "Phonetic": "やまだ^たろう"}],
		"00100020": ["INVENTED-0001"],
	},
	korean: {
		"00100010": [{"Alphabetic": "Hong^Gildong", "Ideographic": "洪^吉洞", "Phonetic": "홍^길동"}],
		"00100020": ["INVENTED-0001"],
	},
	gb18030: {
		"00080070": ["誠運設備"],
		"00100010": [{"Alphabetic": "Wang^XiaoDong", "Ideographic": "王^小东"}],
		"00100020": ["INVENTED-0001"],
		"00104000": ["第一行\r\n誠運乗"],
	},
};

/* what Pillow reads in RAW files of four makers; the sizes are the ones of the
 * reference pictures of libraw.js */
const RAW_FILES = [
	{
		file: "raw-samples/NEF/RAW_NIKON_D90.NEF",
		common: {"date": "2009-02-10T19:47:07.00", "orientation": 1, "make": "NIKON CORPORATION", "model": "NIKON D90", "width": 4310, "height": 2868, "contents": 1},
		exif: {"Make": "NIKON CORPORATION", "Model": "NIKON D90", "ExposureTime": 0.016666666666666666, "FNumber": 3.5, "FocalLength": 50, "FocalLengthIn35mmFilm": 75, "DateTimeOriginal": "2009:02:10 19:47:07", "DateTimeDigitized": "2009:02:10 19:47:07", "Software": "Ver.1.00", "ExposureBiasValue": 0, "Flash": 15, "MeteringMode": 5, "WhiteBalance": 0},
		fields: 38,
	},
	{
		file: "raw-samples/ARW/RAW_SONY_A700.ARW",
		common: {"title": "SONY DSC", "date": "2008-01-01T15:29:46", "orientation": 1, "make": "SONY", "model": "DSLR-A700", "width": 4256, "height": 2856, "contents": 1},
		exif: {"Make": "SONY", "Model": "DSLR-A700", "ExposureTime": 0.001, "FNumber": 8, "PhotographicSensitivity": 250, "FocalLength": 250, "FocalLengthIn35mmFilm": 375, "DateTimeOriginal": "2008:01:01 15:29:46", "DateTimeDigitized": "2008:01:01 15:29:46", "Software": "DSLR-A700 v03", "ExposureBiasValue": -0.8, "Flash": 16, "MeteringMode": 5, "WhiteBalance": 0},
		fields: 40,
	},
	{
		file: "raw-samples/PEF/RAW_PENTAX_KD10.PEF",
		common: {"date": "2010-07-04T11:24:09", "orientation": 8, "make": "PENTAX Corporation", "model": "PENTAX K10D", "width": 2616, "height": 3896, "contents": 1},
		exif: {"Make": "PENTAX Corporation", "Model": "PENTAX K10D", "ExposureTime": 0.00625, "FNumber": 4.5, "PhotographicSensitivity": 640, "FocalLength": 190, "FocalLengthIn35mmFilm": 285, "DateTimeOriginal": "2010:07:04 11:24:09", "DateTimeDigitized": "2010:07:04 11:24:09", "Software": "K10D Ver 1.31", "ExposureBiasValue": 0, "Flash": 16, "MeteringMode": 2, "WhiteBalance": 0},
		fields: 29,
	},
	{
		file: "raw-samples/CR2/sample_canon_400d1.cr2",
		common: {"date": "2010-02-15T12:10:55", "orientation": 1, "make": "Canon", "model": "Canon EOS 400D DIGITAL", "width": 3906, "height": 2602, "contents": 1},
		exif: {"Make": "Canon", "Model": "Canon EOS 400D DIGITAL", "ExposureTime": 0.01, "FNumber": 6.3, "PhotographicSensitivity": 100, "FocalLength": 25, "DateTimeOriginal": "2010:02:15 12:10:55", "DateTimeDigitized": "2010:02:15 12:10:55", "ExposureBiasValue": 0, "Flash": 9, "MeteringMode": 5, "WhiteBalance": 0},
		fields: 32,
	},
];

describe('#metadata', () => {
	const MIN = SOLVER_MINIMAL;
	const DIST = 'http://localhost:9876/base/build/dist/';
	const DICOM = 'dicom_1;greywin_1';
	const elements = [];

	function image(file, solver, modules, attributes, detached) {
		const el = document.createElement('img', { is: 'universal-img_1' });
		el.setAttribute('src', TS + file);
		el.setAttribute('script-directory', DIST);
		el.setAttribute('out', 'rgb');
		if (solver) el.setAttribute('using', solver);
		if (modules) el.setAttribute('with', modules);
		for (const name in attributes || {}) el.setAttribute(name, attributes[name]);
		if (!detached) document.body.appendChild(el);
		elements.push(el);
		return el;
	}

	/* the error of a promise that must be rejected */
	const refusal = promise => promise.then(m => { throw new Error('answered ' + JSON.stringify(m)); }, e => e);

	afterEach(async () => {
		// a session still running would share the page with the next test
		await Promise.all(elements.map(el => el.decodingPromise && el.decodingPromise.catch(() => { })));
		elements.splice(0).forEach(el => el.remove());
	});

	for (const solver of [MIN, window.SOLVER]) {
		it('DICOM, field by field, on ' + solver, async () => {
			const m = await image('DICOM/meta_utf8.dcm', solver, DICOM).metadata();
			expect(m.available).to.equal(true);
			expect(m.common).to.deep.equal({
				date: '2026-01-02T09:30:15.250000+01:00', make: 'Fabrique "Imaginaire" & Cie', model: 'Modèle Ω-3',
				width: 64, height: 48, contents: 1
			});
			for (const [tag, element] of Object.entries(META_UTF8)) {
				expect(m.dicom[tag], tag).to.deep.equal(element);
			}
			expect(Object.keys(m.dicom).length).to.equal(57);
		}).timeout(20000);

		it('camera RAW, field by field, on ' + solver, async () => {
			const m = await image('RAW/meta_gps.dng', solver, 'libraw_1').metadata();
			expect(m.common).to.deep.equal({
				title: 'Mire de test', author: 'Zoé Dupré', date: '2026-12-21T10:20:30.125+01:00', orientation: 6,
				make: 'Bevara', model: 'Imaginaire 1', width: 48, height: 64, contents: 1
			});
			expect(m.exif).to.deep.equal({
				ImageDescription: 'Mire de test', Make: 'Bevara', Model: 'Imaginaire 1', Orientation: 6,
				Software: 'gen_raw_metadata_sample.py', DateTime: '2026:12:21 12:00:00', Artist: 'Zoé Dupré',
				Copyright: 'Bevara Technologies, LLC', ExposureTime: 1 / 250, FNumber: 28 / 10, ExposureProgram: 3,
				PhotographicSensitivity: 400, ExifVersion: '0232', DateTimeOriginal: '2026:12:21 10:20:30',
				DateTimeDigitized: '2026:12:21 10:20:31', OffsetTimeOriginal: '+01:00', ExposureBiasValue: -2 / 3,
				FocalLength: 35, UserComment: 'Été "là"', SubSecTimeOriginal: '125', FocalLengthIn35mmFilm: 52,
				BodySerialNumber: 'SN-000042', LensSpecification: [35, 35, 1.4, null], LensMake: 'Bevara',
				LensModel: 'Imaginar 35mm F1.4',
				GPSVersionID: [2, 3, 0, 0], GPSLatitudeRef: 'N', GPSLatitude: [48, 51, 29.5], GPSLongitudeRef: 'E',
				GPSLongitude: [2, 17, 40.2], GPSAltitudeRef: 0, GPSAltitude: 33.05, GPSTimeStamp: [9, 20, 30],
				GPSMapDatum: 'WGS-84', GPSDateStamp: '2026:12:21'
			});
			expect(m.blobs).to.deep.equal([{ name: 'xmp', size: 1456 }]);
		}).timeout(20000);
	}

	RAW_FILES.forEach(({ file, common, exif, fields }) => {
		it('camera RAW, ' + file, async () => {
			const el = image(file, MIN, 'libraw_1');
			const m = await el.metadata();
			expect(m.common).to.deep.equal(common);
			for (const name in exif) expect(m.exif[name], name).to.deep.equal(exif[name]);
			expect(Object.keys(m.exif).length).to.equal(fields);
			await el.decodingPromise;
			const { width, height } = await el.decode().then(() => ({ width: el.naturalWidth, height: el.naturalHeight }));
			expect([width, height], 'the size announced is the one shown').to.deep.equal([m.common.width, m.common.height]);
		}).timeout(60000);
	});

	Object.entries(CHARSETS).forEach(([name, expected]) => {
		it('DICOM text in ' + name, async () => {
			const m = await image('DICOM/meta_' + name + '.dcm', MIN, DICOM).metadata();
			for (const tag in expected) expect(m.dicom[tag].Value, tag).to.deep.equal(expected[tag]);
			if (expected['00080070']) expect(m.common.make).to.equal(expected['00080070'][0]);
			expect(JSON.stringify(m)).to.not.contain('"raw"');
		}).timeout(20000);
	});

	it('several pictures: common.contents', async () => {
		const m = await image('DICOM/meta_frames.dcm', MIN, DICOM).metadata();
		expect(m.common.contents).to.equal(3);
	}).timeout(20000);

	it('arrives before the end of the decoding, with an event', async () => {
		const el = image('RAW/RAW_CANON_EOS_1DX.CR2', MIN, 'libraw_1');
		let event = null, decoded = false;
		el.addEventListener('metadata', e => { event = { detail: e.detail, decoded: decoded }; });
		el.decodingPromise.then(() => { decoded = true; });
		const m = await el.metadata();
		expect(decoded).to.equal(false);
		expect(event.decoded).to.equal(false);
		expect(event.detail).to.equal(m);
	}).timeout(60000);

	it('asked after the decoding', async () => {
		const el = image('DICOM/meta_latin1.dcm', MIN, DICOM);
		await el.decodingPromise;
		await new Promise(resolve => setTimeout(resolve, 200));   // the session is destroyed by then
		expect((await el.metadata()).common.make).to.equal('Gerätebau Ähnlich');
	}).timeout(20000);

	for (const solver of [MIN, window.SOLVER]) {
		it('in a worker, on ' + solver, async () => {
			const el = image('DICOM/meta_utf8.dcm', solver, DICOM, { 'use-worker': '' });
			const m = await el.metadata();
			expect(m.dicom['00100010'].Value).to.deep.equal(META_UTF8['00100010'].Value);
			expect(await el.decodingPromise).to.contain('blob:');
		}).timeout(20000);

		it('without decoding, on ' + solver, async () => {
			const el = image('DICOM/meta_utf8.dcm', solver, DICOM, {}, true);
			const m = await el.metadata({ decode: false });
			expect(m.common.model).to.equal('Modèle Ω-3');
			expect(el.decodingPromise).to.equal(undefined);
			expect(el.srcset).to.equal('');
		}).timeout(20000);
	}

	it('of an element that is not in the page', async () => {
		const m = await image('DICOM/meta_utf8.dcm', MIN, DICOM, {}, true).metadata();
		expect(m.common.width).to.equal(64);
	}).timeout(20000);

	it('from the cache, with the result', async () => {
		const file = 'DICOM/meta_cyrillic.dcm', attributes = { 'use-cache': '' };
		await caches.delete('universal-img_1');
		const first = image(file, MIN, DICOM, attributes);
		await first.decodingPromise;
		const expected = await first.metadata();
		const cache = await caches.open('universal-img_1');
		for (let i = 0; i < 50 && (await cache.keys()).length < 2; i++) await new Promise(resolve => setTimeout(resolve, 100));

		const second = image(file, MIN, DICOM, attributes);
		await second.decodingPromise;
		await second.decode();
		expect(second.naturalWidth, 'the cached picture is shown').to.equal(64);
		expect(await second.metadata()).to.deep.equal(expected);
		expect(second._messageHandlerNoWorker, 'no session has run').to.equal(null);

		// a result cached by a version without metadata: the file is read again
		for (const request of await cache.keys()) if (request.url.includes('bevara-metadata')) await cache.delete(request);
		const third = image(file, MIN, DICOM, attributes);
		await third.decodingPromise;
		expect(await third.metadata()).to.deep.equal(expected);
		await caches.delete('universal-img_1');
	}).timeout(30000);

	it('a format whose filter gives none', async () => {
		const m = await image('out/dicom/rgb_planar.png', MIN, 'libpng_1').metadata();
		expect(m).to.deep.equal({ available: false, reason: 'none' });
	}).timeout(20000);

	it('a file the browser shows itself', async () => {
		const el = image('out/dicom/rgb_planar.png', MIN, 'libpng_1', { registry: DIST });
		expect(await el.metadata()).to.deep.equal({ available: false, reason: 'native', common: { width: 700, height: 320 } });
		expect(el.native).to.equal(true);
	}).timeout(20000);

	/* Chrome shows no format that has a filter with metadata; Safari does,
	 * camera RAW. The element is made to believe it. */
	it('a file the browser shows itself, read without decoding', async () => {
		const el = image('RAW/meta_gps.dng', MIN, 'libraw_1', { registry: DIST }, true);
		el.decode = () => Promise.resolve();
		Object.defineProperty(el, 'naturalWidth', { value: 48 });
		Object.defineProperty(el, 'naturalHeight', { value: 64 });
		document.body.appendChild(el);
		expect((await el.metadata()).reason).to.equal('native');
		expect((await el.metadata({ decode: false })).exif.LensModel).to.equal('Imaginar 35mm F1.4');
	}).timeout(20000);

	/* The build only produces the current solvers: these come from the registry,
	 * which keeps every published version. */
	for (const solver of ['mm_solver_minimal_1.0.1', 'mm_solver_minimal_1.0.3', 'mm_solver_1.0.10']) {
		it('a solver older than metadata(): ' + solver, async () => {
			const el = image('DICOM/meta_utf8.dcm', solver, DICOM, { registry: 'https://registry.bevara.ddns.net' });
			expect(await el.metadata()).to.deep.equal({ available: false, reason: 'solver' });
			expect(await el.decodingPromise).to.contain('blob:');
			expect(await el.metadata({ decode: false })).to.deep.equal({ available: false, reason: 'solver' });
		}).timeout(20000);
	}

	it('a file that does not open', async () => {
		const e = await refusal(image('DICOM/README_no_such_file.dcm', MIN, DICOM).metadata());
		/* the second when the server sends its 404 without CORS headers: the
		 * tag then stops at its HEAD request, and no session runs */
		expect(e.message).to.match(/cannot (open or decode|fetch)/);
	}).timeout(20000);

	it('an element removed while it waits', async () => {
		const el = image('DICOM/meta_utf8.dcm', MIN, DICOM);
		const asked = refusal(el.metadata());
		el.remove();
		expect((await asked).message).to.contain('removed from the page');
	}).timeout(20000);

	it('the properties of the pids of a session', async () => {
		const el = image('DICOM/ct_12bit_explicit.dcm', MIN, DICOM);
		const convert = el.convertWithCanvas.bind(el);
		let pids = null;
		// between the end of the session and its destruction
		el.convertWithCanvas = async (format, blob) => {
			pids = (await el.properties(['pids'])).pids;
			return convert(format, blob);
		};
		await el.decodingPromise;
		const dicom = pids.find(p => p.filter === 'dcmdmx');
		expect(dicom.connected).to.equal(true);
		expect([dicom.properties.Width, dicom.properties.Height]).to.deep.equal([700, 320]);
		expect(dicom.properties).to.not.have.property('Metadata');
	}).timeout(20000);
});
