#!/usr/bin/env python3
"""MakerWorld API proxy (stdlib only).

Serves https://<host>{path} through this origin, stripping
Content-Encoding / Content-Length so clients don't double-decode.
Streams responses.
"""
import argparse
import logging
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

log = logging.getLogger("makerworld-proxy")
log.setLevel(logging.INFO)
log.addHandler(logging.StreamHandler(sys.stdout))

STRIP_HEADERS = {"content-encoding", "content-length", "transfer-encoding",
                 "transferencoding"}
FORWARD_HEADERS = ("accept", "accept-language", "content-type",
                   "user-agent", "referer", "origin", "authorization",
                   "cookie", "range")
ALLOWED_HOSTS = {"makerworld.com", "makerworld.bblmw.com",
                 "public-cdn.bblmw.com", "public-cdn.bambulab.com"}


class ProxyHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _host(self):
        requested = self.headers.get("X-Upstream-Host")
        if requested in ALLOWED_HOSTS:
            return requested
        return self.server.host

    def _target(self, host):
        return f"https://{host}{self.path}"

    def _upstream(self, host, headers, body):
        headers.setdefault("Accept-Encoding", "identity")
        method = "GET" if self.command == "HEAD" else self.command
        req = urllib.request.Request(self._target(host), data=body, headers=headers,
                                     method=method)
        for attempt in range(2):
            try:
                return urllib.request.urlopen(req, timeout=self.server.timeout)
            except urllib.error.HTTPError as exc:
                return exc
            except Exception:
                if attempt:
                    raise

    def _handle(self):
        # "GET @evil.example/" would otherwise turn the upstream host into URL credentials.
        if not self.path.startswith("/"):
            self.close_connection = True
            self.send_error(400, "path must start with /")
            return
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        headers = {k: v for k, v in self.headers.items()
                   if k.lower() in FORWARD_HEADERS}
        host = self._host()
        sent = False
        try:
            resp = self._upstream(host, headers, body)
        except Exception as exc:
            log.warning("%s %s failed: %s", self.command, self.path, exc)
            self.send_error(502, "upstream request failed")
            return
        try:
            log.info("%s %s -> %s", self.command, self.path, resp.status)
            self.send_response(resp.status)
            for k, v in resp.headers.items():
                if k.lower() not in STRIP_HEADERS:
                    self.send_header(k, v)
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Connection", "close")
            self.end_headers()
            sent = True
            self.close_connection = True
            if self.command != "HEAD":
                while chunk := resp.read(65536):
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
    parser.add_argument("--bind", default="127.0.0.1",
                        help="listen address (default 127.0.0.1; 0.0.0.0 only on a private network)")
    parser.add_argument("--port", type=int, default=4000)
    parser.add_argument("--timeout", type=float, default=30)
    args = parser.parse_args()

    server = ThreadingHTTPServer((args.bind, args.port), ProxyHandler)
    server.host = args.host
    server.timeout = args.timeout
    log.info("Serving %s on http://%s:%s", args.host, args.bind, args.port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log.info("shutting down")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
