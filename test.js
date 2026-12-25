
window.TS = 'https://bevara.ddns.net/test-signals/';

/* The full solver, as the build produces it (solver/CMakeLists.txt VERSION).
 * One name here instead of a literal in every test file: the suite pinned
 * mm_solver_1.0.1 after the build had moved to 1.0.4, then 1.0.4 after it had
 * moved to 1.0.5, and each time the build went red on 404s for a solver that
 * no longer existed. Bump this with the solver. */
window.SOLVER = 'mm_solver_1.0.12';

/* The same for the minimal solver (solver_minimal/CMakeLists.txt VERSION). The
 * tests pinned mm_solver_minimal_1.0.1 until 2026-12-22: 263 of them went red
 * on Jenkins from build #184 on, when the build moved to 1.0.2, while they kept
 * passing on a laptop whose build/dist still held the old file. */
window.SOLVER_MINIMAL = 'mm_solver_minimal_1.0.5';

/* A tag left in the page keeps its solver, and Chrome refuses the 124th Wasm
 * memory of a page ("Cannot allocate Wasm memory for new instance"). Most tests
 * go through create_test, which leaves its tag: on Jenkins everything after the
 * 173rd test failed, each one waiting for its whole timeout (#193: 225 failures,
 * 3 h 23). */
afterEach(() => document.querySelectorAll('[is^="universal-"]').forEach((el) => el.remove()));

function create_test(tag, extension, using_attribute, with_atribute, test_file, reference_file, done, out, useCache, noWorker) {
  let img;
  new Promise(function (resolve, reject) {
    img = document.createElement(tag, { "is": extension });
    img.setAttribute("src", test_file);

    if (using_attribute) {
      img.setAttribute("using", using_attribute);
    }

    if (with_atribute) {
      img.setAttribute("with", with_atribute);
    }

    img.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");

    if (out) {
      img.setAttribute("out", out);
    }

    if (useCache) {
      img.setAttribute("use-cache", "");
    }

    if (!noWorker) {
      img.setAttribute("use-worker", "");
    }

    img.setAttribute("test", "");

    document.body.appendChild(img);
    console.log(using_attribute + ";" + with_atribute + " : Tag " + tag + " extended by " + extension + " has been added to the DOM");
    img.decodingPromise.then(src => {
      if (reference_file) {
        return Promise.all([
          fetch(src),
          fetch(reference_file)
        ]);
      } else {
        resolve();
        return Promise.all([]);
      }
    })
      .then((responses) => {
        if (responses.length === 0) {
          return;
        }
        console.log(using_attribute + ";" + with_atribute + " : Both test and reference signal has been processed");
        arrayBuffers = responses.map(response => response.arrayBuffer());
        return Promise.all(arrayBuffers)
          .then(buffers => {
            console.log(using_attribute + ";" + with_atribute + " : Calculating hash of the results");
            hashedBuffers = buffers.map(buffer => crypto.subtle.digest('SHA-256', buffer));
            return Promise.all(hashedBuffers)
              .then(hashedResults => {
                console.log(using_attribute + ";" + with_atribute + " : Transforming hashes of to hex values");
                const result = new Uint8Array(hashedResults[0]);
                const ref = new Uint8Array(hashedResults[1]);
                /* Array.from(...) first: Uint8Array.prototype.map() returns
                 * another Uint8Array, so a string return value from the
                 * callback gets silently coerced back to a number (NaN -> 0
                 * for any byte whose hex digits include a-f) instead of
                 * building a real hex string - only decimal-looking digests
                 * came out right before this fix. Didn't affect pass/fail
                 * (both sides went through the same lossy transform) but
                 * made the logged "hex values" wrong/misleading. */
                const resultHex = Array.from(result).map(b => b.toString(16).padStart(2, '0')).join('');
                const refHex = Array.from(ref).map(b => b.toString(16).padStart(2, '0')).join('');
                console.log(using_attribute + ";" + with_atribute + " : hex values of result is " + resultHex + " and expected is " + refHex);
                expect(resultHex).to.equal(refHex);
                console.log(using_attribute + ";" + with_atribute + " : Test OK");
                resolve();
              });
          });
      })
      .catch(reject);
  })
    .then(
      () => {
        if (img.parentNode) {
          img.parentNode.removeChild(img);
        }
        done();
      },
      (err) => {
        if (img.parentNode) {
          img.parentNode.removeChild(img);
        }
        done(err);
      }
    );
}

/* Looks for an ISOBMFF 'hdlr' box and checks its handler-type field (4
 * bytes, after box-size/type header is already consumed by the caller
 * finding 'hdlr' itself: version(1)+flags(3)+predefined(4) follow
 * immediately after the 'hdlr' fourcc). Shared by every "video" tag
 * structural test - see create_structural_video_test below. */
function hasHandlerType(bytes, type) {
  const needle = [type.charCodeAt(0), type.charCodeAt(1), type.charCodeAt(2), type.charCodeAt(3)];
  for (let i = 0; i + 3 < bytes.length; i++) {
    if (bytes[i] === 0x68 && bytes[i + 1] === 0x64 && bytes[i + 2] === 0x6c && bytes[i + 3] === 0x72) {
      const handlerOffset = i + 4 + 8;
      if (bytes[handlerOffset] === needle[0] && bytes[handlerOffset + 1] === needle[1] &&
        bytes[handlerOffset + 2] === needle[2] && bytes[handlerOffset + 3] === needle[3]) {
        return true;
      }
    }
  }
  return false;
}

const HANDLER_NAMES = { vide: 'video', soun: 'audio' };

/* Number of pictures a player shows from the video track of an mp4.
 *
 * Counting the samples is not enough: a sample the edit list skips is in the
 * file and never shown. That is how libx264 lost the first two pictures of
 * every source with B pictures until 1.0.10 - 50 samples in the output, 48 on
 * screen. A sample counts when its composition time falls inside an edit;
 * without an edit list, all of them do. Reads moov sample tables and movie
 * fragments, for the first video track. Returns -1 without a video track. */
function countPresentedPictures(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const boxes = (start, end) => {
    const list = [];
    while (start + 8 <= end) {
      let size = v.getUint32(start), head = 8;
      if (size === 1) { size = Number(v.getBigUint64(start + 8)); head = 16; }
      else if (size === 0) size = end - start;
      if (size < head || start + size > end) break;
      list.push({ type: String.fromCharCode(...bytes.subarray(start + 4, start + 8)), at: start + head, end: start + size });
      start += size;
    }
    return list;
  };
  const all = (box, type) => box ? boxes(box.at, box.end).filter(b => b.type === type) : [];
  const get = (box, ...path) => path.reduce((b, type) => all(b, type)[0], box);
  const root = { at: 0, end: bytes.length };
  // timescale field of mvhd and mdhd, whose times are 64-bit in version 1
  const timescale = b => v.getUint32(b.at + (v.getUint8(b.at) ? 20 : 12));

  const moov = get(root, 'moov');
  const trak = all(moov, 'trak').find(t => {
    const hdlr = get(t, 'mdia', 'hdlr');
    return hdlr && String.fromCharCode(...bytes.subarray(hdlr.at + 8, hdlr.at + 12)) === 'vide';
  });
  if (!trak) return -1;
  const tkhd = get(trak, 'tkhd');
  const trackId = v.getUint32(tkhd.at + (v.getUint8(tkhd.at) ? 20 : 12));

  // composition time of every sample, in the media timescale
  const times = [];
  let dts = 0;
  const stbl = get(trak, 'mdia', 'minf', 'stbl');
  const stts = get(stbl, 'stts'), ctts = get(stbl, 'ctts');
  for (let i = 0, n = stts ? v.getUint32(stts.at + 4) : 0; i < n; i++) {
    const count = v.getUint32(stts.at + 8 + 8 * i), delta = v.getUint32(stts.at + 12 + 8 * i);
    for (let k = 0; k < count; k++, dts += delta) times.push(dts);
  }
  for (let i = 0, s = 0, n = ctts ? v.getUint32(ctts.at + 4) : 0; i < n; i++) {
    const count = v.getUint32(ctts.at + 8 + 8 * i), offset = v.getInt32(ctts.at + 12 + 8 * i);
    for (let k = 0; k < count && s < times.length; k++, s++) times[s] += offset;
  }
  const trex = all(get(moov, 'mvex'), 'trex').find(b => v.getUint32(b.at + 4) === trackId);
  for (const moof of all(root, 'moof')) {
    for (const traf of all(moof, 'traf')) {
      const tfhd = get(traf, 'tfhd'), tfdt = get(traf, 'tfdt');
      if (v.getUint32(tfhd.at + 4) !== trackId) continue;
      const hf = v.getUint32(tfhd.at) & 0xffffff;
      let duration = trex ? v.getUint32(trex.at + 12) : 0;
      if (hf & 0x8) duration = v.getUint32(tfhd.at + 8 + (hf & 0x1 ? 8 : 0) + (hf & 0x2 ? 4 : 0));
      if (tfdt) dts = v.getUint8(tfdt.at) ? Number(v.getBigUint64(tfdt.at + 4)) : v.getUint32(tfdt.at + 4);
      for (const trun of all(traf, 'trun')) {
        const f = v.getUint32(trun.at) & 0xffffff, count = v.getUint32(trun.at + 4);
        let at = trun.at + 8 + (f & 0x1 ? 4 : 0) + (f & 0x4 ? 4 : 0);
        for (let k = 0; k < count; k++) {
          let d = duration, offset = 0;
          if (f & 0x100) { d = v.getUint32(at); at += 4; }
          if (f & 0x200) at += 4;
          if (f & 0x400) at += 4;
          if (f & 0x800) { offset = v.getInt32(at); at += 4; }
          times.push(dts + offset);
          dts += d;
        }
      }
    }
  }

  const elst = get(trak, 'edts', 'elst');
  if (!elst) return times.length;
  const scale = timescale(get(trak, 'mdia', 'mdhd')) / timescale(get(moov, 'mvhd'));
  const wide = v.getUint8(elst.at) === 1, edits = [];
  for (let i = 0, n = v.getUint32(elst.at + 4); i < n; i++) {
    const at = elst.at + 8 + (wide ? 20 : 12) * i;
    const duration = wide ? Number(v.getBigUint64(at)) : v.getUint32(at);
    const start = wide ? Number(v.getBigInt64(at + 8)) : v.getInt32(at + 4);
    // -1 is an empty edit; a duration of 0 runs to the end of the media
    if (start >= 0) edits.push([start, duration ? start + duration * scale : Infinity]);
  }
  return times.filter(t => edits.some(([start, end]) => t >= start && t < end)).length;
}

/* For "video" tag tests: the produced mp4 embeds a creation_time
 * timestamp that differs on every run (confirmed non-byte-reproducible:
 * two back-to-back runs of the exact same input hash differently), so
 * create_test's byte-hash comparison against a fixed reference can never
 * reliably pass for this tag - see libx264.js's original comment for the
 * regression this was written to catch. Verifies the box structure
 * instead: that every handler type in expectHandlers (e.g. ['vide'] or
 * ['vide', 'soun']) is actually present as a track in the output, and,
 * when expectPictures is given, that a player shows exactly that many
 * pictures. */
function create_structural_video_test(using_attribute, with_atribute, test_file, done, expectHandlers, expectPictures) {
  let el = document.createElement('video', { "is": "universal-video_1" });
  el.setAttribute("src", test_file);
  if (using_attribute) el.setAttribute("using", using_attribute);
  if (with_atribute) el.setAttribute("with", with_atribute);
  el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
  el.setAttribute("test", "");
  document.body.appendChild(el);

  el.decodingPromise
    .then(src => fetch(src))
    .then(resp => resp.arrayBuffer())
    .then(buf => {
      const bytes = new Uint8Array(buf);
      if (el.parentNode) el.parentNode.removeChild(el);

      for (const h of expectHandlers) {
        if (!hasHandlerType(bytes, h)) {
          done(new Error(`Regression: no ${HANDLER_NAMES[h] || h} track (hdlr '${h}') found in the output mp4`));
          return;
        }
      }
      const pictures = countPresentedPictures(bytes);
      console.log(`${with_atribute} : ${pictures} pictures shown from ${test_file}`);
      if (expectPictures !== undefined && pictures !== expectPictures) {
        done(new Error(`Regression: the output mp4 shows ${pictures} pictures, ${expectPictures} expected`));
        return;
      }
      done();
    })
    .catch(err => {
      if (el.parentNode) el.parentNode.removeChild(el);
      done(err);
    });
}

/* For what only the canvas draws (360-degree video, mosaics of tiles): plays the
 * source and compares the canvas with a reference picture, which is the view
 * computed from the scene the signal was made of, not a capture. The decoder and
 * the texture filtering leave a noise, so the measure is a PSNR, in dB, on
 * pictures reduced to the size of the reference; a wrong face, a wrong direction
 * or a missing tile falls under 17 dB. The reference is the last picture of the
 * signal: the canvas is looked at until it matches, and the best value is what
 * the failure reports.
 *
 * The compositor draws with WebGL. Karma's ChromeHeadless starts with
 * --disable-gpu and offers none: the test is skipped there. */
function create_canvas_view_test(context, using_attribute, with_attribute, source, reference_file, expectPsnr, done) {
  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2') && !probe.getContext('webgl')) return context.skip();

  const el = document.createElement('canvas', { "is": "universal-canvas_1" });
  el.setAttribute("data-url", source);
  el.setAttribute("using", using_attribute);
  el.setAttribute("with", with_attribute);
  // the compositor: without it, the canvas shows the decoded pictures as they are,
  // or the browser plays the file itself
  el.setAttribute("interactive", "");
  el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
  // WebGL may empty its buffer once the page has shown it: kept, so that it can be read
  el.getContext = (type, attributes) =>
    HTMLCanvasElement.prototype.getContext.call(el, type, { ...attributes, preserveDrawingBuffer: true });
  document.body.appendChild(el);

  let best = 0, over = false;
  const end = (err) => {
    if (over) return;
    over = true;
    console.log(`${with_attribute} : ${best.toFixed(1)} dB for ${source}`);
    if (el.parentNode) el.parentNode.removeChild(el);
    done(err);
  };
  const ref = new Image();
  ref.crossOrigin = "anonymous";
  ref.onerror = () => end(new Error(`no reference at ${reference_file}`));
  ref.onload = () => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    /* The canvas takes the shape of the coded picture, whatever it holds; the
     * vertical field of view is fixed, so what two shapes have in common is
     * their middle. */
    const pixels = (picture, w, h, aspect) => {
      const cw = Math.min(w, h * aspect), ch = Math.min(h, w / aspect);
      if (cw < w - 1 && ch < h - 1) throw new Error('unexpected crop');
      g.imageSmoothingQuality = "high";
      // opaque first: a canvas that has drawn nothing is transparent, and would let
      // the reference drawn just before show through
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(picture, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, c.width, c.height);
      return g.getImageData(0, 0, c.width, c.height).data;
    };
    let shape = 0, expected = null;
    const start = performance.now();
    const look = () => {
      if (over) return;
      const aspect = Math.min(ref.naturalWidth / ref.naturalHeight, el.width / el.height);
      if (aspect !== shape) {
        shape = aspect;
        c.height = ref.naturalHeight;
        c.width = Math.round(c.height * aspect);
        expected = pixels(ref, ref.naturalWidth, ref.naturalHeight, aspect);
      }
      const got = pixels(el, el.width, el.height, aspect);
      let sum = 0;
      for (let i = 0; i < got.length; i++) sum += (got[i] - expected[i]) ** 2;
      best = Math.max(best, 10 * Math.log10(255 * 255 * got.length * 0.75 / Math.max(sum, 1)));
      if (best >= expectPsnr) return end();
      if (performance.now() - start > 40000)
        return end(new Error(`the canvas never matched the view: ${best.toFixed(1)} dB at best, ${expectPsnr} expected`));
      requestAnimationFrame(look);
    };
    look();
  };
  ref.src = reference_file;
}

/* For image ("out=rgb") tests: the PNG this filter chain's raw-RGB output
 * produces isn't byte-reproducible across runs/environments even when the
 * decoded content is correct (confirmed on libheif: decoding both the
 * result and a stale reference to raw pixels showed them byte-for-byte
 * identical even though the encoded PNG files - and their hashes -
 * didn't match; the compressor's filter/zlib choices vary, not the
 * actual decoded content). Decodes both images via canvas and compares
 * actual pixels instead of create_test's raw file-byte hash, so the
 * comparison doesn't depend on the compressor's non-determinism. */
function create_pixel_test(tag, extension, using_attribute, with_atribute, test_file, reference_file, done, out) {
  let el = document.createElement(tag, { "is": extension });
  el.setAttribute("src", test_file);
  if (using_attribute) el.setAttribute("using", using_attribute);
  if (with_atribute) el.setAttribute("with", with_atribute);
  el.setAttribute("script-directory", "http://localhost:9876/base/build/dist/");
  if (out) el.setAttribute("out", out);
  el.setAttribute("test", "");
  document.body.appendChild(el);

  const toPixels = (url) => fetch(url)
    .then(r => r.blob())
    .then(blob => createImageBitmap(blob))
    .then(bitmap => {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      return { width: bitmap.width, height: bitmap.height, data: ctx.getImageData(0, 0, bitmap.width, bitmap.height).data };
    });

  el.decodingPromise
    .then(src => Promise.all([toPixels(src), toPixels(reference_file)]))
    .then(([result, reference]) => {
      if (el.parentNode) el.parentNode.removeChild(el);

      if (result.width !== reference.width || result.height !== reference.height) {
        throw new Error(`dimension mismatch: got ${result.width}x${result.height}, expected ${reference.width}x${reference.height}`);
      }
      if (result.data.length !== reference.data.length) {
        throw new Error(`pixel buffer length mismatch: got ${result.data.length}, expected ${reference.data.length}`);
      }
      for (let i = 0; i < result.data.length; i++) {
        if (result.data[i] !== reference.data[i]) {
          throw new Error(`pixel data mismatch at byte offset ${i}: got ${result.data[i]}, expected ${reference.data[i]}`);
        }
      }
      done();
    })
    .catch(err => {
      if (el.parentNode) el.parentNode.removeChild(el);
      done(err);
    });
}
