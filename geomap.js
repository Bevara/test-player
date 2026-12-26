describe('#geomap', () => {
	// The ne_110m_* signals are Natural Earth's (public domain); the others come
	// from test_signals/tools/gen_geo_samples.py and gen_gpkg_samples.py.
	//
	// The coordinates read were compared with GDAL's on these files and on 94
	// of GDAL's own test files: the same, point for point (GDAL cuts arcs in
	// more points). The surfaces of
	// Natural Earth's countries were filled again with Pillow, and are the same
	// but for the pixels of their edges.
	//
	// florence.pmtiles (OpenStreetMap, ODbL) and whitney.pmtiles (USGS) are
	// samples of the PMTiles specification; the other tiles come from
	// test_signals/tools/gen_tile_samples.py. The shapes of 79 tiles were compared
	// with those of mapbox-vector-tile cut by GEOS: the same lengths, areas and
	// points.
	//
	// The references are the pipeline outputs.
	const cases = [
		['ne_110m_countries.geojson', 'ne_110m_countries_geojson', 'GeoJSON, surfaces of the whole world'],
		['ne_110m_places.geojson', 'ne_110m_places_geojson', 'GeoJSON, named points'],
		['simplestyle.geojson', 'simplestyle_geojson', 'GeoJSON, colours and every geometry'],
		['antimeridian.geojson', 'antimeridian_geojson', 'GeoJSON, one feature per line, across 180 degrees'],
		['styles.kml', 'styles_kml', 'KML, shared styles, hidden place and track'],
		['styles.kmz', 'styles_kml', 'KMZ'],
		['hike.gpx', 'hike_gpx', 'GPX, tracks, route and waypoints'],
		['ne_110m_rivers.shp', 'ne_110m_rivers_shp', 'Shapefile, lines'],
		['atlas.gpkg', 'atlas_gpkg', 'GeoPackage, layers in degrees and in web map coordinates'],
		['curves.gpkg', 'curves_gpkg', 'GeoPackage, curves and every other geometry, in metres'],
		['metres.shp', 'metres_shp', 'Shapefile, surfaces with holes and measures, in metres'],
		['florence.pmtiles', 'florence_pmtiles', 'PMTiles, a street map of vector tiles'],
		['whitney.pmtiles', 'whitney_pmtiles', 'PMTiles, WebP pictures'],
		['world.mbtiles', 'world_mbtiles', 'MBTiles, vector tiles in two tables, one without row numbers'],
		['whitney.mbtiles', 'whitney_mbtiles', 'MBTiles, JPEG pictures'],
		['europe.mvt', 'europe_mvt', 'one vector tile, with layers of its own'],
	];

	cases.forEach(([signal, ref, label]) => {
		it('should draw ' + label + ' to rgb with worker', (done) => {
			create_pixel_test(
				'img',
				'universal-img_1',
				SOLVER_MINIMAL,
				// the WebP tiles of a map are left to the decoder of that format
				label.includes('WebP') ? 'geomap_1;libwebp_1' : 'geomap_1',
				TS + "GEO/" + signal,
				TS + "out/geomap/" + ref + ".png",
				done,
				"rgb"
			);
		}).timeout(60000);
	});
});
