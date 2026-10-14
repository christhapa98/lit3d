#!/usr/bin/env python3
import sys
from http.server import HTTPServer, BaseHTTPRequestHandler
from curl_cffi import requests

class ProxyHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        target_url = f"https://makerworld.com{self.path}"
        try:
            r = requests.get(target_url, impersonate="chrome124", timeout=15)
            self.send_response(r.status_code)
            for k, v in r.headers.items():
                if k.lower() not in ["content-encoding", "content-length", "transfer-encoding"]:
                    self.send_header(k, v)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(r.content)
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as e:
            try:
                self.send_response(502)
                self.end_headers()
                self.wfile.write(str(e).encode())
            except Exception:
                pass

    def log_message(self, format, *args):
        # Quiet logger
        pass

if __name__ == "__main__":
    port = 4000
    server = HTTPServer(("127.0.0.1", port), ProxyHandler)
    print(f"MakerWorld proxy running on http://127.0.0.1:{port}")
    server.serve_forever()
