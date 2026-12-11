#!/usr/bin/env python3
"""Check that the outside services the explorer depends on still answer.

The site is static, but it links to and loads from several services it
doesn't control. This checks a sample of every kind of URL it uses:

  - links and resources in index.html
  - each Base Map provider (one tile each, read from js/sea_atlas_explorer.js)
  - every Library Catalog (HOLLIS) record the data refers to
  - chart permalinks and "View chart in atlas" links (sample; --all for every chart)
  - chart tiles on the live server (sample; --all for every chart)

Usage:
    python3 tools/check_links.py [--all] [--tiles-from URL]

Exits with status 1 if anything is broken. Redirects are reported but
are not failures; a redirect is often the first sign a link is moving.
Harvard's permanent-link services always redirect, so their redirects are
expected and not reported.
Needs only Python 3.
"""
import argparse
import concurrent.futures
import json
import math
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_TILES = "https://sea-atlases.org/maps/tiles/"
USER_AGENT = "SeaAtlasExplorer-link-check/1.0"
TIMEOUT = 20
# Permanent-link resolvers: redirecting is their job, so a redirect from
# one of these is expected. The page they redirect to must still load.
RESOLVERS = {"id.lib.harvard.edu", "nrs.harvard.edu"}


def read(relpath):
    with open(os.path.join(REPO, relpath), encoding="utf-8") as f:
        return f.read()


def hollis_record_url(number):
    # Keep in step with hollis_record_url() in js/sea_atlas_explorer.js.
    return "https://id.lib.harvard.edu/alma/99" + number + "0203941/catalog"


def page_links():
    html = read("index.html")
    urls = sorted(set(re.findall(r'(?:href|src)="(https://[^"]+)"', html)))
    return [("index.html link", u, u) for u in urls]


def base_map_tiles():
    js = read("js/sea_atlas_explorer.js")
    key = re.search(r"var STADIA_API_KEY = '([^']*)'", js)
    checks = []
    for name, template, rest in re.findall(r"var (\w+) = L\.tileLayer\('([^']+)'(\+STADIA_API_KEY)?", js):
        url = template + (key.group(1) if rest and key else "")
        url = url.replace("{s}", "a").replace("{z}", "2").replace("{x}", "1").replace("{y}", "1")
        checks.append(("Base Map " + name, url, template))
    return checks


def tms_tile(props):
    """A TMS tile (z, x, y) at the centre of a chart, at its smallest zoom."""
    z = int(props["minZoom"])
    lat = (float(props["minLat"]) + float(props["maxLat"])) / 2
    lng = (float(props["minLong"]) + float(props["maxLong"])) / 2
    n = 2 ** z
    x = int((lng + 180) / 360 * n)
    rad = math.radians(lat)
    y_xyz = int((1 - math.log(math.tan(rad) + 1 / math.cos(rad)) / math.pi) / 2 * n)
    return z, x, n - 1 - y_xyz


def data_checks(check_all, tiles_from):
    atlases = json.loads(read("data/atlases.json"))
    charts = [f["properties"] for f in json.loads(read("data/all_atlases.geojson"))["features"]]

    hollis = sorted({a["hollis"] for a in atlases} | {c["HOLLIS"] for c in charts})
    checks = [("Catalog record " + h, hollis_record_url(h), h) for h in hollis]

    if check_all:
        sample = charts
    else:
        # The first chart of each atlas.
        seen, sample = set(), []
        for c in sorted(charts, key=lambda c: c["UNIQUE_ID"]):
            if c["collection"] not in seen:
                seen.add(c["collection"])
                sample.append(c)

    for c in sample:
        uid = c["UNIQUE_ID"]
        checks.append(("Permalink " + uid, "https://nrs.harvard.edu/" + c["URN"], uid))
        if c.get("SEQUENCE") is not None and c.get("atlasURN"):
            checks.append(("Chart in atlas " + uid,
                           "https://nrs.harvard.edu/%s?n=%s" % (c["atlasURN"], c["SEQUENCE"]), uid))
        z, x, y = tms_tile(c)
        checks.append(("Chart tile " + uid, "%s%s/%d/%d/%d.png" % (tiles_from, uid, z, x, y), uid))
    return checks


def fetch(url):
    """Returns (status, final_url, error)."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            response.read(1)
            return response.status, response.geturl(), None
    except urllib.error.HTTPError as e:
        return e.code, url, None
    except Exception as e:  # DNS failure, timeout, TLS error...
        return None, url, str(getattr(e, "reason", e))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--all", action="store_true", help="check every chart, not one per atlas")
    parser.add_argument("--tiles-from", default=DEFAULT_TILES,
                        help="base URL of the chart tiles (default: %(default)s)")
    args = parser.parse_args()
    tiles_from = args.tiles_from if args.tiles_from.endswith("/") else args.tiles_from + "/"

    checks = page_links() + base_map_tiles() + data_checks(args.all, tiles_from)
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda c: fetch(c[1]), checks))

    broken = moved = 0
    for (label, url, _), (status, final, error) in zip(checks, results):
        if error or status is None or status >= 400:
            broken += 1
            print("BROKEN  %-28s %s\n        %s" % (label, url, error or "HTTP %s" % status))
        elif (final.rstrip("/") != url.rstrip("/")
              and urllib.parse.urlsplit(url).hostname not in RESOLVERS):
            moved += 1
            print("MOVED   %-28s %s\n        -> %s" % (label, url, final))
    print("\n%d checked, %d broken, %d redirected." % (len(checks), broken, moved))
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
