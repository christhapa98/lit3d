#!/usr/bin/env python3
"""MakerWorld impersonation proxy.

Serves https://<host>{path} through this origin using a chrome124 TLS
impersonation, stripping Content-Encoding / Content-Length so browsers
don't double-decode. Streams responses and keeps an upstream session
(connection reuse + cookie jar, e.g. cf_clearance).
"""
import argparse
import logging
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from curl_cffi import requests

log = logging.getLogger("makerworld-proxy")
log.setLevel(logging.INFO)
log.addHandler(logging.StreamHandler(sys.stdout))

STRIP_HEADERS = {"content-encoding", "content-length", "transfer-encoding",
                 "transferencoding"}
FORWARD_HEADERS = ("accept", "accept-language", "content-type",
                   "user-agent", "referer", "origin", "authorization",
                   "cookie", "range")

SESSION = requests.Session(impersonate="chrome124")


class ProxyHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _target(self):
        return f"https://{self.server.host}{self.path}"

    def _upstream(self, headers, body):
        for attempt in range(2):
            try:
                return SESSION.request(
                    self.command, self._target(), headers=headers, data=body,
                    stream=True, timeout=self.server.timeout,
                )
            except Exception:
                if attempt:
                    raise

    def _handle(self):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        headers = {k: v for k, v in self.headers.items()
                   if k.lower() in FORWARD_HEADERS}
        sent = False
        try:
            resp = self._upstream(headers, body)
        except Exception as exc:
            log.warning("%s %s failed: %s", self.command, self.path, exc)
            self.send_error(502, "upstream request failed")
            return
        try:
            log.info("%s %s -> %s", self.command, self.path, resp.status_code)
            self.send_response(resp.status_code)
            for k, v in resp.headers.multi_items():
                if k.lower() not in STRIP_HEADERS:
                    self.send_header(k, v)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Connection", "close")
            self.end_headers()
            sent = True
            self.close_connection = True
            if self.command != "HEAD":
                for chunk in resp.iter_content():
                    self.wfile.write(chunk)
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True
        except Exception as exc:
            log.warning("%s %s stream failed: %s", self.command, self.path, exc)
            if not sent:
                self.send_error(502, "upstream stream failed")
        finally:
            resp.close()

    do_GET = do_HEAD = do_POST = do_PUT = do_DELETE = do_PATCH = _handle

    def log_message(self, fmt, *args):
        log.info("%s - %s", self.address_string(), fmt % args)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="makerworld.com",
                        help="upstream host (default makerworld.com)")
    parser.add_argument("--port", type=int, default=4000)
    parser.add_argument("--timeout", type=float, default=30)
    args = parser.parse_args()

    server = ThreadingHTTPServer(("127.0.0.1", args.port), ProxyHandler)
    server.host = args.host
    server.timeout = args.timeout
    log.info("Serving %s on http://127.0.0.1:%s", args.host, args.port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log.info("shutting down")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
