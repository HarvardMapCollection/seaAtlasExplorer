# Static, client-only site with no server runtime

The explorer started as PHP. That was mainly a convenient way to read the atlas CSV and the GeoJSON and print the sidebar markup. The site will probably go years without a maintainer, and a server runtime is the part most likely to break as it ages: Phase 1 had to patch fatal errors on PHP 8.4. We therefore made it static files only. The browser fetches `data/atlases.json` and `data/all_atlases.geojson` and renders everything in plain JavaScript, with no build step, and it works from any static file server and any subdirectory.

## Consequences

- **The Contact tab was removed on purpose, not by oversight.** It was the only feature that needed a server (`mail()` plus a home-made CAPTCHA). As far as anyone knows it was never used, and a third-party form service would just add another dependency that can decay. Don't bring it back without a hosted way to send mail.
- **The single-chart page (`tiles/?chart_id=`) and the per-chart GeoJSON files it loaded are retired.** Atlas Views (`?atlas=<id>[,<id>…]`) cover the same need inside the main explorer.
- **The existing URL contract is still supported.** That means `atlas`, `active` and `mapbounds`. A missing `atlas` now means `all`.
- **The Jupyter notebooks in `data/pipeline/` are a historical record** of how the GeoJSON was built, last run in 2015–16. They are not a pipeline anyone runs.
