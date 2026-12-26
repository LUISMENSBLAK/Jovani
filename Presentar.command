#!/usr/bin/env python3
"""Abre la presentación compilada en el navegador local."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

site = Path(__file__).resolve().parent / "dist"
if not (site / "index.html").is_file():
    raise SystemExit("Falta la versión compilada. Ejecuta npm run build.")

handler = partial(SimpleHTTPRequestHandler, directory=str(site))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    address = f"http://127.0.0.1:{server.server_port}/"
    print(f"Presentación disponible en {address}", flush=True)
    print("Mantén esta ventana abierta. Pulsa Ctrl+C para terminar.", flush=True)
    webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
