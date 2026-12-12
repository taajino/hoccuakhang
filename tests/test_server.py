import http.client
import os
import sys
import threading
import unittest
from http.server import ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
import server  # noqa: E402


class TestKhangServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.KhangAppHandler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def _get(self, path, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            conn.request("GET", path, headers=headers or {})
            resp = conn.getresponse()
            body = resp.read()
            return resp.status, dict(resp.getheaders()), body
        finally:
            conn.close()

    def test_server_py_blocked(self):
        status, _, _ = self._get("/server.py")
        self.assertEqual(status, 404)

    def test_traversal_blocked(self):
        status, _, _ = self._get("/../be-hoc-moi-ngay/server.py")
        self.assertEqual(status, 404)
        status2, _, _ = self._get("/%2e%2e/server.py")
        self.assertEqual(status2, 404)

    def test_index_ok_and_no_cors(self):
        status, headers, body = self._get("/index.html")
        self.assertEqual(status, 200)
        self.assertNotIn("Access-Control-Allow-Origin", headers)
        self.assertGreater(len(body), 100)

    def test_range_prefix(self):
        with open(os.path.join(ROOT, "index.html"), "rb") as f:
            expected = f.read(16)
        status, headers, body = self._get("/index.html", {"Range": "bytes=0-15"})
        self.assertEqual(status, 206)
        self.assertEqual(body, expected)
        self.assertTrue(headers.get("Content-Range", "").startswith("bytes 0-15/"))

    def test_range_suffix(self):
        with open(os.path.join(ROOT, "index.html"), "rb") as f:
            data = f.read()
        status, headers, body = self._get("/index.html", {"Range": "bytes=-16"})
        self.assertEqual(status, 206)
        self.assertEqual(body, data[-16:])
        self.assertEqual(
            headers.get("Content-Range"),
            f"bytes {len(data) - 16}-{len(data) - 1}/{len(data)}",
        )

    def test_range_out_of_bounds_416(self):
        status, headers, _ = self._get("/index.html", {"Range": "bytes=99999999-"})
        self.assertEqual(status, 416)
        self.assertTrue(headers.get("Content-Range", "").startswith("bytes */"))

    def test_parse_cli_args_defaults_to_loopback(self):
        self.assertEqual(server.parse_cli_args([]), ("127.0.0.1", 8088))
        self.assertEqual(server.parse_cli_args(["8099"]), ("127.0.0.1", 8099))
        self.assertEqual(server.parse_cli_args(["--lan", "9090"]), ("0.0.0.0", 9090))

    def test_edge_tts_concurrent_requests_locked(self):
        import tempfile
        import types
        from unittest import mock

        class FakeComm:
            def __init__(self, text, voice, rate):
                self.text = text

            async def save(self, path):
                with open(path, "wb") as f:
                    f.write(b"ID3" + b"\x00" * 256)

        fake_mod = types.SimpleNamespace(Communicate=FakeComm)
        results = []
        with tempfile.TemporaryDirectory() as td, \
                mock.patch.object(server, "EDGE_CACHE_DIR", td), \
                mock.patch.dict(sys.modules, {"edge_tts": fake_mod}):
            def worker():
                st, _, body = self._get("/api/tts?voice=vi-VN-HoaiMyNeural&text=Xin%20chao%20Khang")
                results.append((st, len(body)))

            threads = [threading.Thread(target=worker) for _ in range(6)]
            for t in threads:
                t.start()
            for t in threads:
                t.join(timeout=5)
        self.assertEqual(len(results), 6)
        self.assertTrue(all(st == 200 and sz >= 256 for st, sz in results), results)


if __name__ == "__main__":
    unittest.main()
