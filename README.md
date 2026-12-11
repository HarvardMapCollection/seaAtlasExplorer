Sea Atlas Explorer
==================

This interface, developed by the Harvard Map Collection, displays pre-rendered tiles of georeferenced images for exploration and public consumption. This is the code that powers the Map Collection's [Sea Atlas Exhibition](http://www.sea-atlases.org/maps/?atlas=all)

If you'd like to re-use the code from this project, the best entry points are the GeoJSON file that contains the details of each sea chart (`data/all_atlases.geojson`) and the JSON file that contains information on the atlases themselves (`data/atlases.json`). These serve as the basis for generating the map you see on the site. `js/atlas_lists.js` loads them and renders the sidebar lists, and the main JavaScript powering the map is in `js/sea_atlas_explorer.js`. It will require some adaptation, but you may be able to build on our work in your own project.

## Running it

The site is static files only: there is no server-side code and no build step (see `docs/adr/0001-static-client-only-site.md`). Serve the repository folder from any web server, for example `python3 -m http.server`, and open `index.html`. Opening the file directly (`file://`) won't work, because browsers block loading the data files that way.

The chart tiles in `tiles/<chart id>/` are not kept in this repository. They must already be present on the server alongside `index.html`.

### Local testing with the live tiles

Because the tiles aren't in the repository, displayed charts show up blank when the site is served locally with a plain static server. To test with real tiles, use the included development server instead:

```
python3 tools/serve_local.py
```

Then open <http://localhost:8765/?atlas=all>. It serves the repository like `python3 -m http.server` does, and redirects any tile it can't find locally to the live site (`https://sea-atlases.org/maps/tiles/`). Tiles you do have locally are served first. Options:

- `python3 tools/serve_local.py 9000` uses a different port.
- `python3 tools/serve_local.py --tiles-from https://example.org/tiles/` takes missing tiles from a different server.

It needs only Python 3, with no packages to install. It is a testing aid only and is not used in production.

The notebooks and TSVs in `data/pipeline/` are a historical record of how the GeoJSON was built, not something you need to run.

If you need to generate map tiles from georeferenced images for your project, we used [`gdal2tiles.py`](http://www.gdal.org/gdal2tiles.html), and would recommend it for other projects as well.
