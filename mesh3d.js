describe('#mesh3d', () => {
	// The knot_* signals come from test_signals/tools/gen_mesh3d_samples.py; the
	// .glb are samples of Khronos (glTF-Sample-Assets), the other .3mf samples
	// of the 3MF Consortium.
	//
	// tools/check_mesh3d_samples.py reads the models again in Python and draws
	// them by casting rays: without textures, less than 0.1 % of the pixels of
	// a model are more than 2 levels away, all on its edges. Textured models
	// are only compared loosely (no mipmaps in Python), but the test charts of
	// Khronos show their own expected result beside the tested one. The cloud
	// of points has no second renderer: it was looked at.
	//
	// The .fbx come from the tests of ufbx, which has the same scenes as OBJ:
	// the number of triangles, the area and the box of both were compared, and
	// the drawings were looked at beside those of three.js (FBXLoader).
	//
	// pump.e57 comes from the tests of pye57 (MIT), bunny.e57 and colors_16_bits.e57
	// from those of libE57Format (CC0), e57_* from tools/gen_e57_samples.py. The
	// position and colour of every point drawn were compared with pye57, on these
	// (but the 16 bits, which it does not read) and on nine others, one of 8.5 million
	// points: the same, to the rounding of floats.
	//
	// The land_* clouds come from tools/gen_las_samples.py, autzen_trim.laz and
	// copc.laz from the tests of PDAL. Every point (coordinates, class, colour)
	// was compared with laspy, for LAS, and with LASzip, for LAZ, on some 400 files of
	// all the point formats (LAZ 4 and 5 are not read): no difference. land_rgb8, land_rgb16 and
	// land_channels are the same cloud, so their references are the same.
	//
	// A COPC file of over 3 million points is read by levels; none is here, for its
	// size. On autzen-classified.copc.laz (10.6 million points, 81 MB) the points
	// of the first levels are those that laspy gives.
	//
	// The usd_* signals come from tools/gen_usd_samples.py, InterpolationTest.usdz
	// from the USD working group (usd-wg/assets, CC0). tools/check_usd_samples.py
	// compares the corners, normals and colours of the triangles with what OpenUSD
	// composes: the same on these, and on the scenes of usd-wg/assets.
	//
	// halite, melilite and molecule.cif come from the Crystallography Open Database
	// (1000041, 9007369 and 7204732, public domain), 1BNA, 4HHB and ATP.cif from the
	// Protein Data Bank (CC0); syntax.cif is made for these tests. The atoms that the
	// symmetry gives, the bonds and the chains of 180 files of both were compared with
	// what gemmi reads: no difference, but for 3 files that lack their symmetry
	// operations and are refused.
	//
	// The compressed glTF: CesiumMilkTruck and RiggedFigure are the Draco samples of
	// Khronos, MeshoptCubeTest its meshopt sample (one row of cubes per kind of
	// compression), put in one file by tools/pack_gltf.py; Fox_meshopt is Fox.glb
	// through gltfpack -cc. MeshoptCubeTest gives the same pixels as its
	// uncompressed twin; the others lose precision when compressed, and are 35 to
	// 48 dB from the drawings of their originals.
	//
	// The references are the pipeline outputs. The renderer built natively
	// gives them pixel for pixel with -ffp-contract=off; with fused
	// multiply-adds, a few tens of pixels differ.
	//
	// They date from when one filter read every format; since then each format but STL,
	// OBJ and PLY has a filter of its own, which gives the model to mesh3d as it is in
	// memory. No pixel has changed.
	const readers = {
		glb: 'meshgltf_1', gltf: 'meshgltf_1', fbx: 'meshfbx_1', '3mf': 'mesh3mf_1',
		usdz: 'meshusd_1', usda: 'meshusd_1', usdc: 'meshusd_1',
		las: 'meshscan_1', laz: 'meshscan_1', e57: 'meshscan_1', cif: 'meshcif_1',
	};
	// the geometry of a compressed glTF goes through one more filter and back
	const helpers = {
		'CesiumMilkTruck_draco.glb': 'meshdraco_1', 'RiggedFigure_draco.glb': 'meshdraco_1',
		'MeshoptCubeTest.glb': 'meshopt_1', 'Fox_meshopt.glb': 'meshopt_1',
	};
	const filters = (signal) => [readers[signal.split('.').pop()], helpers[signal], 'mesh3d_1'].filter(Boolean).join(';');

	const cases = [
		['BoxTextured_embedded.gltf', 'BoxTextured_embedded_gltf', 'glTF with its data inside'],
		['BoxVertexColors.glb', 'BoxVertexColors_glb', 'GLB, colours on the vertices'],
		['CesiumMan.glb', 'CesiumMan_glb', 'GLB, skin'],
		['CesiumMilkTruck.glb', 'CesiumMilkTruck_glb', 'GLB, several materials'],
		['Fox.glb', 'Fox_glb', 'GLB, skin and texture, no normals'],
		['MorphPrimitivesTest.glb', 'MorphPrimitivesTest_glb', 'GLB, morph targets'],
		['NegativeScaleTest.glb', 'NegativeScaleTest_glb', 'GLB, mirrored nodes'],
		['TextureCoordinateTest.glb', 'TextureCoordinateTest_glb', 'GLB, texture coordinates'],
		['TextureSettingsTest.glb', 'TextureSettingsTest_glb', 'GLB, texture wrapping and culling'],
		['VertexColorTest.glb', 'VertexColorTest_glb', 'GLB, colours times texture'],
		['cube_gears_prod.3mf', 'cube_gears_prod_3mf', '3MF, objects in other parts'],
		['dodeca_chain_loop_color.3mf', 'dodeca_chain_loop_color_3mf', '3MF, coloured components'],
		['heartgears.3mf', 'heartgears_3mf', '3MF'],
		['pyramid_vertexcolor.3mf', 'pyramid_vertexcolor_3mf', '3MF, colour gradients'],
		['sphere_logo.3mf', 'sphere_logo_3mf', '3MF, texture'],
		['knot_ascii.ply', 'knot_ascii_ply', 'PLY, text'],
		['knot_be.ply', 'knot_be_ply', 'PLY, big-endian doubles'],
		['knot_cloud.ply', 'knot_cloud_ply', 'PLY, cloud of points'],
		['knot_normals_le.ply', 'knot_normals_le_ply', 'PLY, little-endian with normals'],
		['knot_ascii.stl', 'knot_ascii_stl', 'STL, text'],
		['knot_binary.stl', 'knot_binary_stl', 'STL, binary that begins with "solid"'],
		['knot_magics.stl', 'knot_magics_stl', 'STL, Magics colours'],
		['knot_viscam.stl', 'knot_viscam_stl', 'STL, VisCAM colours'],
		['knot_colors.obj', 'knot_colors_obj', 'OBJ, colours and relative indices'],
		['knot_normals.obj', 'knot_normals_obj', 'OBJ, quads with normals'],
		['concave.obj', 'concave_obj', 'OBJ, concave polygons'],
		['concave.ply', 'concave_ply', 'PLY, concave polygons'],
		['max6_teapot_3000_binary.fbx', 'max6_teapot_3000_binary_fbx', 'FBX 3000, 3ds Max 6'],
		['max7_skin_5000_binary.fbx', 'max7_skin_5000_binary_fbx', 'FBX 5000, skin'],
		['max2009_cube_texture_6100_binary.fbx', 'max2009_cube_texture_6100_binary_fbx', 'FBX 6100, texture inside'],
		['maya_textured_cube_7500_binary.fbx', 'maya_textured_cube_7500_binary_fbx', 'FBX 7500, texture inside'],
		['maya_color_sets_7500_ascii.fbx', 'maya_color_sets_7500_ascii_fbx', 'FBX 7500 as text, colours on the vertices'],
		['blender_suzanne_multimaterial_7400_binary.fbx', 'blender_suzanne_multimaterial_7400_binary_fbx', 'FBX 7400, a material per face'],
		['maya_kenney_character_7700_binary.fbx', 'maya_kenney_character_7700_binary_fbx', 'FBX 7700, skinned character'],
		['maya_axes_7700_ascii.fbx', 'maya_axes_7700_ascii_fbx', 'FBX 7700 as text, concave polygons'],
		['land_rgb8.las', 'land_rgb8_las', 'LAS 1.2, colours on 8 bits'],
		['land_rgb16.laz', 'land_rgb16_laz', 'LAZ 1.2, colours, time and extra bytes'],
		['land_channels.laz', 'land_channels_laz', 'LAZ 1.4, four scanner channels'],
		['land_noise.laz', 'land_noise_laz', 'LAZ 1.4, height scale, noise left out'],
		['land_degrees.laz', 'land_degrees_laz', 'LAZ 1.2, longitudes and latitudes'],
		['autzen_trim.laz', 'autzen_trim_laz', 'LAZ 1.2, a real survey'],
		['copc.laz', 'copc_laz', 'LAZ 1.4, COPC'],
		['pump.e57', 'pump_e57', 'E57, a real scan in colours'],
		['bunny.e57', 'bunny_e57', 'E57, height scale'],
		['colors_16_bits.e57', 'colors_16_bits_e57', 'E57, colours on 16 bits'],
		['e57_poses.e57', 'e57_poses_e57', 'E57, two scans with angles, floats and invalid points'],
		['e57_colors.e57', 'e57_colors_e57', 'E57, colours beyond their declared range'],
		['usd_package.usdz', 'usd_package_usdz', 'USDZ, layers in folders and a texture'],
		['InterpolationTest.usdz', 'InterpolationTest_usdz', 'USDZ, textures and animations'],
		['usd_compose.usda', 'usd_compose_usda', 'USD as text, variants and instances'],
		['usd_xforms.usda', 'usd_xforms_usda', 'USD as text, every transform operation'],
		['halite.cif', 'halite_cif', 'CIF, a salt cut at its cell'],
		['melilite.cif', 'melilite_cif', 'CIF, a mineral with places shared by two elements'],
		['molecule.cif', 'molecule_cif', 'CIF, molecules made whole'],
		['syntax.cif', 'syntax_cif', 'CIF, every way to write it'],
		['ATP.cif', 'ATP_cif', 'mmCIF, one component'],
		['1BNA.cif', '1BNA_cif', 'mmCIF, DNA'],
		['4HHB.cif', '4HHB_cif', 'mmCIF, protein with its ligands'],
		['CesiumMilkTruck_draco.glb', 'CesiumMilkTruck_draco_glb', 'GLB, Draco, texture'],
		['RiggedFigure_draco.glb', 'RiggedFigure_draco_glb', 'GLB, Draco, skeleton'],
		['MeshoptCubeTest.glb', 'MeshoptCubeTest_glb', 'GLB, meshopt, every mode and filter'],
		['Fox_meshopt.glb', 'Fox_meshopt_glb', 'GLB, meshopt, made by gltfpack'],
		['usd_primvars.usdc', 'usd_primvars_usdc', 'USD, colours and normals of every interpolation'],
		['usd_inst.usdc', 'usd_inst_usdc', 'USD, point instancer'],
		['usd_skel.usdc', 'usd_skel_usdc', 'USD, skeleton'],
	];

	cases.forEach(([signal, ref, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				filters(signal),
				TS + "MESH3D/" + signal,
				TS + "out/mesh3d/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});

	// The scene of the same module, turned by hand in a canvas. The references are
	// pictures of the canvas (mm_solver_1.0.15, Chrome on macOS), looked at beside
	// the drawings above: the same view, in perspective. GPUs differ on the
	// edges, hence a PSNR and not the pixels.
	const scenes = [
		['knot_viscam.stl', 'knot_viscam_stl', 'STL, colours'],
		['TextureSettingsTest.glb', 'TextureSettingsTest_glb', 'GLB, textures that repeat'],
		['max2009_cube_texture_6100_binary.fbx', 'max2009_cube_texture_6100_binary_fbx', 'FBX, texture inside'],
		['CesiumMilkTruck_draco.glb', 'CesiumMilkTruck_draco_glb', 'GLB, Draco'],
		['autzen_trim.laz', 'autzen_trim_laz', 'LAZ, cloud of points'],
		['pump.e57', 'pump_e57', 'E57, cloud of points'],
		['usd_package.usdz', 'usd_package_usdz', 'USDZ, texture'],
		['halite.cif', 'halite_cif', 'CIF, balls and sticks'],
	];

	scenes.forEach(([signal, ref, label]) => {
		it('should compose ' + label + ' into a canvas', function (done) {
			create_canvas_view_test(this, SOLVER, filters(signal), TS + "MESH3D/" + signal, TS + "out/mesh3d/" + ref + "_canvas.png", 28, done);
		}).timeout(60000);
	});
});
