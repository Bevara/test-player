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
	// The references are the pipeline outputs. The renderer built natively
	// gives them pixel for pixel with -ffp-contract=off; with fused
	// multiply-adds, a few tens of pixels differ.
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
	];

	cases.forEach(([signal, ref, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				"mesh3d_1",
				TS + "MESH3D/" + signal,
				TS + "out/mesh3d/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
