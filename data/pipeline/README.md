# Data pipeline (historical)

These notebooks and TSVs record how `data/all_atlases.geojson` was originally built and enriched: merging the per-atlas TSVs, adding metadata and URNs, computing zoom levels and sorting. They were last run in 2015–2016.

They are kept for context, not for re-running as they are. Their file paths refer to the repository's old layout (for example `geoJson/all_atlases.geojson`, now `data/all_atlases.geojson`), and `geoJson_separator.ipynb` produced per-chart GeoJSON files for a single-chart page that has since been retired.

The explorer itself reads only `data/atlases.json` and `data/all_atlases.geojson`.
