// Loads the explorer's data and renders the sidebar lists and breadcrumb.
//
// This replaces the PHP includes that used to build this markup on the
// server. The element ids and classes produced here are relied on by
// js/sea_atlas_explorer.js, js/hopscotch-test.js and the CSS, so keep them
// stable. See docs/adr/0001-static-client-only-site.md.

var ATLASES_URL = "data/atlases.json";
var CHARTS_URL = "data/all_atlases.geojson";

var escape_html = function(value) {
	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
};

// Reads ?atlas= and returns the ids of the active atlases.
// A missing value, or one that includes "all", means every atlas (the
// Exhibition). Unknown ids are ignored. Order follows the URL.
var active_atlas_ids = function(atlasParam, atlases) {
	var allIds = atlases.map(function(atlas) { return atlas.id; });
	if (atlasParam === null) {
		return allIds;
	}
	var requested = atlasParam.split(",");
	if (requested.indexOf("all") > -1) {
		return allIds;
	}
	return requested.filter(function(id) { return allIds.indexOf(id) > -1; });
};

var author_name = function(atlas) {
	var name = atlas.authorLastName + ", " + atlas.authorFirstName;
	if (atlas.authorMiddleName !== "") {
		name += " " + atlas.authorMiddleName;
	}
	return name;
};

// The opening markup of one atlas section in either list. The section's
// chart entries go after this, followed by ATLAS_SECTION_END.
//   dynamic - true for the Current View list, false for the Comprehensive List
//   multi   - true when more than one atlas is active
var atlas_section_start = function(atlas, dynamic, multi) {
	var id = escape_html(atlas.id);
	var html = "";
	html += "<div class=\"awesome-marker-icon-cadetblue awesome-marker\" style=\"width: 35px; height: 45px;position: relative;float: left;\"><i class=\"atlasIcons atlasIcons-" + escape_html(atlas.icon) + "  icon-white\"></i></div>";
	if (dynamic && multi) {
		html += "<div class=\"selection-checkbox\"><input id=\"" + id + "_checkbox\" type=\"checkbox\" class=\"filterControl\" value=\"" + id + "\" checked/><label for=\"" + id + "_checkbox\"></label></div>";
	}
	html += "<div id=\"" + id + (dynamic ? "CurrentHeading" : "BigListHeading") + "\" class=\"collapsible collapseL1\">";
	html += "<div>";
	html += "<span class=\"arrow fa " + (multi ? "fa-plus-square-o" : "fa-minus-square-o") + "\"></span>";
	var titleTag = multi ? "h2" : "h1";
	var authorTag = multi ? "h3" : "h2";
	html += "<" + titleTag + ">" + escape_html(atlas.title) + "</" + titleTag + ">";
	html += "<" + authorTag + ">" + escape_html(author_name(atlas)) + ", " + escape_html(atlas.pubYear) + "</" + authorTag + ">";
	if (dynamic) {
		html += "<span id=\"" + id + "Counter\" class=\"counter\"></span>";
	}
	html += "</div>";
	html += "<div id=\"" + id + (dynamic ? "CurrentContent" : "MainContent") + "\"" + (multi ? "" : " style=\"display:block;\"") + ">";
	html += "<div class=\"atlasDescription\">";
	html += "<p>" + escape_html(atlas.description) + "</p>";
	html += "<p><a href=\"https://id.lib.harvard.edu/aleph/" + escape_html(atlas.hollis) + "/catalog\">View this atlas in the Library Catalog (HOLLIS)</a></p>";
	html += "<p class=\"view-chart-column-label\">View chart</p>";
	html += "</div>";
	return html;
};
var ATLAS_SECTION_END = "</div></div>";

// One chart's row in the Comprehensive List.
var chart_entry = function(props) {
	var uid = escape_html(props.UNIQUE_ID);
	var html = "<h3 class=\"chart-scope\">";
	html += "<span class=\"" + uid + " id-link\">";
	html += "<i class=\"fa fa-map-marker\" title=\"Zoom to this sea chart\"></i>  ";
	html += escape_html(props.geographic_scope);
	html += "</span>";
	html += "<input type=\"checkbox\" id=\"static_list_add_" + uid + "_to_map\" class=\"add-to-map " + uid + "\"><label for=\"static_list_add_" + uid + "_to_map\"></label>";
	html += "</h3>";
	return html;
};

var render_comprehensive_list = function(atlases, activeIds, charts, isExhibition) {
	var multi = activeIds.length > 1;
	var html = "<h1><i class=\"fa fa-list\"></i> Comprehensive List</h1>";
	if (isExhibition) {
		html += "<p>This is a list of all of the charts in this exhibition, grouped by atlas. It's a great way to explore the charts in the order they were presented in the atlas, but within the context of a modern map.</p>";
	} else {
		html += "<p>This is a list of all of the charts in this atlas. It's a great way to explore the charts in the order they were presented in the atlas, but within the context of a modern map.</p>";
	}
	html += "<p>The other way to view this exhibition is through the dynamic list, represented by a compass (<i class=\"fa fa-compass\" title=\"compass example\"></i>) on the tabs above. The dynamic list updates with the current view, allowing you to use the main map to find charts of specific areas.</p>";

	// Charts are listed in UNIQUE_ID order, which is their order in the atlas.
	var props = charts.features.map(function(feature) { return feature.properties; });
	props.sort(function(a, b) {
		return a.UNIQUE_ID < b.UNIQUE_ID ? -1 : (a.UNIQUE_ID > b.UNIQUE_ID ? 1 : 0);
	});
	atlases.forEach(function(atlas) {
		if (activeIds.indexOf(atlas.id) === -1) {
			return;
		}
		html += atlas_section_start(atlas, false, multi);
		props.forEach(function(p) {
			if (p.collection === atlas.id) {
				html += chart_entry(p);
			}
		});
		html += ATLAS_SECTION_END;
	});
	document.getElementById("bigList").innerHTML = html;
};

var render_current_view = function(atlases, activeIds) {
	var multi = activeIds.length > 1;
	var html = "<h1><i class=\"fa fa-compass\"></i> Current View</h1>";
	html += "<p>This list updates based on the portion of the map being displayed. You can navigate the map to the right to focus on an area, and use this tab to find charts in that area.</p>";
	html += "<p>For a list of all charts in this exhibit, click the list icon (<i class=\"fa fa-list\" title=\"list icon example\"></i>) on the tabs above.</p>";
	html += "<div id=\"allAtlasesCheckboxContainer\">";
	if (multi) {
		html += "<input type=\"checkbox\" id=\"allAtlasesCheckbox\" class=\"filterControl\" style=\"margin:0;\" onclick=\"toggle(this)\" checked>";
		html += "<label for=\"allAtlasesCheckbox\">Select All Atlases</label>";
	}
	html += "</div>";
	atlases.forEach(function(atlas) {
		if (activeIds.indexOf(atlas.id) > -1) {
			html += atlas_section_start(atlas, true, multi) + ATLAS_SECTION_END;
		}
	});
	document.getElementById("currentView").innerHTML = html;
};

var render_breadcrumb = function(atlases, activeIds, isExhibition) {
	var html;
	if (isExhibition) {
		html = "Sea Atlas Explorer";
	} else {
		var titles = atlases
			.filter(function(atlas) { return activeIds.indexOf(atlas.id) > -1; })
			.map(function(atlas) { return escape_html(atlas.title); });
		html = "<a href=\"./?atlas=all\">Sea Atlas Explorer</a>&nbsp;»&nbsp;" + titles.join(" | ");
	}
	document.getElementById("breadcrumb").insertAdjacentHTML("beforeend", html);
};

// The atlas metadata in the shape sea_atlas_explorer.js expects.
var collection_info = function(atlases) {
	var info = {};
	atlases.forEach(function(atlas) {
		info[atlas.id] = {
			prettyTitle: atlas.title,
			authorFirstName: atlas.authorFirstName,
			authorMiddleName: atlas.authorMiddleName,
			authorLastName: atlas.authorLastName,
			atlasIcon: atlas.icon,
			pubYear: atlas.pubYear
		};
	});
	return info;
};

var fetch_json = function(url) {
	return fetch(url).then(function(response) {
		if (!response.ok) {
			throw new Error(url + ": HTTP " + response.status);
		}
		return response.json();
	});
};

// Entry point, called from index.html.
var start_explorer = function() {
	Promise.all([fetch_json(ATLASES_URL), fetch_json(CHARTS_URL)]).then(function(results) {
		var atlases = results[0];
		var charts = results[1];
		var atlasParam = getURLParameter("atlas");
		var isExhibition = atlasParam === null || atlasParam === "all";
		var activeIds = active_atlas_ids(atlasParam, atlases);

		render_breadcrumb(atlases, activeIds, isExhibition);
		render_comprehensive_list(atlases, activeIds, charts, isExhibition);
		render_current_view(atlases, activeIds);

		// collapsible lists
		$(".collapsible").collapsible();
		$(".bigListCollapsible").collapsible();

		geojson_bbox(charts, activeIds, collection_info(atlases));

		// Lets js/hopscotch-test.js start the tour now that its targets exist.
		document.dispatchEvent(new Event("sea-atlas-explorer:ready"));
	}).catch(function(error) {
		console.error("Sea Atlas Explorer failed to load its data", error);
		document.getElementById("chartCount").textContent =
			"Sorry, the sea chart data could not be loaded. Please try reloading the page.";
	});
};
