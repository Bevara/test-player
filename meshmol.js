describe('#meshmol', () => {
	// Molecules in the text formats of chemistry and biology. meshmol writes them as
	// mmCIF, that meshcif reads and mesh3d draws.
	//
	// Signals: test_signals/tools/gen_molecule_samples.py; the proteins and the DNA
	// come from the Protein Data Bank, caffeine from PubChem.
	//
	// Verification: 1CRN, 1BNA, 1D66 and 4HHB give the same picture, pixel for
	// pixel, from their PDB file and from the mmCIF file that the Protein Data Bank
	// publishes. Caffeine is written in four formats with the same atoms: the four
	// pictures have to be the same, hence the one reference.
	//
	// References are the pipeline output, looked at.
	const files = [
		['1bna.pdb', '1bna', 'DNA from a PDB file'],
		['4hhb.pdb', '4hhb', 'haemoglobin from a PDB file'],
		['caffeine.sdf', 'caffeine', 'a molecule from a SDF file'],
		['caffeine_v3000.mol', 'caffeine', 'a molecule from a MOL file, V3000'],
		['caffeine.mol2', 'caffeine', 'a molecule from a MOL2 file'],
		['caffeine.xyz', 'caffeine', 'a molecule from a XYZ file'],
		['caffeine_2d.mol', 'caffeine_2d', 'the flat drawing of a MOL file'],
	];
	files.forEach(([file, ref, what]) => {
		it('should draw ' + what + ' with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				'meshmol_1;meshcif_1;mesh3d_1',
				TS + 'MOLECULE/' + file,
				TS + 'out/meshmol/' + ref + '.png',
				done,
				'rgb'
			);
		}).timeout(60000);
	});
});
