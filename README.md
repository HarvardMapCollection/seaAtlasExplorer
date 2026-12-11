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

## Outside dependencies

The site is meant to keep running for years with nobody looking after it, so it depends on as few outside services as possible.

- **Libraries and fonts are in the repository**, not loaded from CDNs. Leaflet 0.7.3, jQuery 2.1.3, Font Awesome 4.1.0 and the Cinzel and Lusitana fonts are in `lib/`. Smaller libraries are in `js/` and `css/`. Their licences are in `LICENSES/`. To upgrade one, replace its folder and update the path in `index.html`.
- **Base Maps come from outside providers**: Stamen via Stadia Maps (needs the API key in `js/sea_atlas_explorer.js`), OpenStreetMap and Esri. If the current Base Map can't load any tiles, for example because the key has lapsed or a provider has shut down, `js/basemap_fallback.js` switches to the next one. Providers that need no key come first.
- **Links out** go to the Library Catalog (HOLLIS), Harvard's permanent links (`nrs.harvard.edu`) and a few Harvard Library pages.

### Checking for broken links

To see whether any of those outside services have moved or gone away, run:

```
python3 tools/check_links.py
```

It checks the links in `index.html`, one tile from each Base Map, every Library Catalog record the data refers to, and a sample of chart permalinks and chart tiles on the live server. `--all` checks every chart instead of one per atlas. It lists anything broken or redirected and exits with status 1 if something is broken. Like the local server, it needs only Python 3.

If you need to generate map tiles from georeferenced images for your project, we used [`gdal2tiles.py`](http://www.gdal.org/gdal2tiles.html), and would recommend it for other projects as well.
