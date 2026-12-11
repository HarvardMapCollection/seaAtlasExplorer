#!/usr/bin/env python3
"""Serve the explorer locally, fetching chart tiles from the live site.

The chart tiles (tiles/<chart id>/z/x/y.png) are not kept in this
repository. This serves the repository as static files and redirects
any tile request it can't find locally to the live site, so the
explorer can be tested end to end without a copy of the tiles.

Usage (from anywhere):
    python3 tools/serve_local.py [port] [--tiles-from URL]

Then open http://localhost:8765/?atlas=all
"""
import argparse
import http.server
import os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_TILES = "https://sea-atlases.org/maps/tiles/"


def make_handler(tiles_from):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=REPO, **kwargs)

        def do_GET(self):
            path = self.path.split("?", 1)[0]
            if path.startswith("/tiles/") and not os.path.exists(self.translate_path(path)):
                self.send_response(302)
                self.send_header("Location", tiles_from + path[len("/tiles/"):])
                self.end_headers()
                return
            super().do_GET()

    return Handler


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("port", nargs="?", type=int, default=8765)
    parser.add_argument("--tiles-from", default=DEFAULT_TILES,
                        help="base URL for tiles missing locally (default: %(default)s)")
    args = parser.parse_args()
    tiles_from = args.tiles_from if args.tiles_from.endswith("/") else args.tiles_from + "/"
    server = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(tiles_from))
    print(f"Serving {REPO} at http://localhost:{args.port}/?atlas=all")
    print(f"Missing tiles redirect to {tiles_from}")
    server.serve_forever()


if __name__ == "__main__":
    main()
