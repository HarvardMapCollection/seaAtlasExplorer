// Switches to another Base Map when the current one can't load any tiles,
// for example because an API key has lapsed or a tile service has been
// retired. Without this, the map behind the Charts would just go blank.
//
// A Base Map counts as failed when it has had BASEMAP_FAILURE_THRESHOLD tile
// errors without loading a single tile since it was shown. Each Base Map is
// given up on at most once per visit, so a visitor who is offline doesn't
// cycle through them forever. A Base Map that loads some tiles and then
// errors (for example past its maximum zoom) is left alone.

var BASEMAP_FAILURE_THRESHOLD = 8;

// map           - the Leaflet map
// fallbackOrder - every Base Map layer, in the order to try them
var enable_basemap_fallback = function(map, fallbackOrder) {
	var failed = [];

	fallbackOrder.forEach(function(layer) {
		var loaded = 0;
		var errors = 0;

		map.on("layeradd", function(e) {
			if (e.layer === layer) {
				loaded = 0;
				errors = 0;
			}
		});
		layer.on("tileload", function() {
			loaded++;
		});
		layer.on("tileerror", function() {
			errors++;
			if (loaded > 0 || errors < BASEMAP_FAILURE_THRESHOLD) {
				return;
			}
			if (!map.hasLayer(layer) || failed.indexOf(layer) > -1) {
				return;
			}
			failed.push(layer);
			var next = fallbackOrder.filter(function(candidate) {
				return failed.indexOf(candidate) === -1;
			})[0];
			if (!next) {
				console.warn("Sea Atlas Explorer: no Base Map could load any tiles.");
				return;
			}
			console.warn("Sea Atlas Explorer: a Base Map failed to load; switching to another.");
			map.removeLayer(layer);
			map.addLayer(next);
		});
	});
};
