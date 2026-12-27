describe('#libde265', () => {
	// UVideo.ts hardcodes destination "out.mp4" + transcode ["c=avc"], so
	// testing any raw video decoder needs an encoder (libx264_1) in the graph
	// regardless of what's being tested.
	//
	// This used to be a functional-only test - it passed whenever the session
	// ended - and it kept passing for months while libde265 1.1.1 rejected this
	// file's PPS and produced no picture at all: the output was an MP4 with an
	// empty video track. The size of the output is the cheapest witness that
	// pictures came out: a few kilobytes of headers without them, about 18 MB
	// with the 4267 pictures re-encoded. Decoding and re-encoding 142 s of 720p
	// takes about 200 s, hence the timeout.
	//
	// The file is the one that showed the bug; a shorter clip
	// (TSU_640x360.mp4) decodes on both libde265 versions and would not.
	it('should decode the pictures of hevcds_720p30_2M_videoonly.mp4 with worker', (done) => {
		const v = document.createElement('video', { is: 'universal-video_1' });
		v.setAttribute('src', TS + "HEVC/hevcds_720p30_2M_videoonly.mp4");
		v.setAttribute('using', SOLVER);
		v.setAttribute('with', "isobmff_1;libde265_1;mp4mx_1;libx264_1");
		v.setAttribute('script-directory', "http://localhost:9876/base/build/dist/");
		v.setAttribute('use-worker', "");
		v.setAttribute('test', "");
		document.body.appendChild(v);
		v.decodingPromise
			.then(src => fetch(src))
			.then(r => r.arrayBuffer())
			.then(buf => {
				console.log(SOLVER + ";isobmff_1;libde265_1;mp4mx_1;libx264_1 : output of " + buf.byteLength + " bytes");
				expect(buf.byteLength).to.be.above(1000000);
				done();
			})
			.catch(done);
	}).timeout(400000);

	// 10 bits in 4:2:2, that libx264 does not take as they are: the filter
	// brings the pictures to 8 bits, 4:2:0. Until 1.0.15 the encoder was left out
	// and the output was uncompressed video. A test card made with ffmpeg and x265.
	it('should decode HEVC 4:2:2 10 bits to H.264', (done) => {
		create_structural_video_test(SOLVER, "isobmff_1;libde265_1;mp4mx_1;libx264_1", TS + "HEVC/testcard_422_10bit.mp4", done, ['vide'], 25);
	}).timeout(60000);
});
