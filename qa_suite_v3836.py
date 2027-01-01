#!/usr/bin/env python3
"""
Automated Full-Site Headless Chromium QA Suite for v3.8.35
Runs 6 live browser suites via Chrome DevTools Protocol (CDP) with zero external Python deps.
Usage:
  python3 qa_suite_v3835.py [path_to_html] [path_to_docx_dir]
"""
import base64
import hashlib
import json
import os
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request


class CDPClient:
    """Minimal stdlib RFC6455 WebSocket client for Chrome DevTools Protocol."""

    def __init__(self, ws_url, timeout=30):
        parsed = urllib.parse.urlparse(ws_url)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 80
        path = parsed.path + (("?" + parsed.query) if parsed.query else "")
        self.sock = socket.create_connection((host, port), timeout=timeout)
        self.sock.settimeout(timeout)
        key = base64.b64encode(os.urandom(16)).decode("ascii")
        req = (
            f"GET {path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode("ascii"))
        resp = b""
        while b"\r\n\r\n" not in resp:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise RuntimeError("WebSocket handshake failed")
            resp += chunk
        self._buf = resp.split(b"\r\n\r\n", 1)[1]
        self._msg_id = 0
        self.events = []

    def _recv_exact(self, n):
        while len(self._buf) < n:
            chunk = self.sock.recv(65536)
            if not chunk:
                raise RuntimeError("WebSocket closed unexpectedly")
            self._buf += chunk
        out = self._buf[:n]
        self._buf = self._buf[n:]
        return out

    def _read_frame(self):
        hdr = self._recv_exact(2)
        b1, b2 = hdr[0], hdr[1]
        opcode = b1 & 0x0F
        masked = (b2 & 0x80) != 0
        length = b2 & 0x7F
        if length == 126:
            length = struct.unpack("!H", self._recv_exact(2))[0]
        elif length == 127:
            length = struct.unpack("!Q", self._recv_exact(8))[0]
        mask_key = self._recv_exact(4) if masked else None
        payload = self._recv_exact(length)
        if masked:
            payload = bytes(b ^ mask_key[i % 4] for i, b in enumerate(payload))
        return opcode, payload

    def send_text(self, text):
        data = text.encode("utf-8")
        mask_key = os.urandom(4)
        header = bytearray([0x81])
        n = len(data)
        if n < 126:
            header.append(0x80 | n)
        elif n < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", n))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", n))
        header.extend(mask_key)
        masked = bytes(b ^ mask_key[i % 4] for i, b in enumerate(data))
        self.sock.sendall(bytes(header) + masked)

    def call(self, method, params=None):
        self._msg_id += 1
        cid = self._msg_id
        self.send_text(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            opcode, payload = self._read_frame()
            if opcode == 0x8:
                raise RuntimeError("WebSocket closed by browser")
            if opcode == 0x9:
                continue
            if opcode != 0x1:
                continue
            msg = json.loads(payload.decode("utf-8"))
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error on {method}: {msg['error']}")
                return msg.get("result", {})
            if "method" in msg:
                self.events.append(msg)

    def eval_js(self, expr, await_promise=True):
        res = self.call("Runtime.evaluate", {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": await_promise,
        })
        if "exceptionDetails" in res:
            raise RuntimeError("JS Exception: " + json.dumps(res["exceptionDetails"], ensure_ascii=False))
        return res.get("result", {}).get("value")

    def close(self):
        try:
            self.sock.close()
        except Exception:
            pass


def find_free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def find_chromium():
    for cand in ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]:
        if os.path.exists(cand):
            return cand
    raise RuntimeError("No Chromium/Chrome binary found")


def run_qa(html_path, docx_dir=None):
    html_abs = os.path.abspath(html_path)
    assert os.path.exists(html_abs), f"HTML not found: {html_abs}"
    file_url = "file://" + urllib.parse.quote(html_abs)

    port = find_free_port()
    user_data = tempfile.mkdtemp(prefix="ld_qa_chrome_")
    chrome_bin = find_chromium()
    proc = subprocess.Popen(
        [
            chrome_bin,
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            f"--remote-debugging-port={port}",
            f"--user-data-dir={user_data}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    cdp = None
    try:
        # Wait for CDP HTTP endpoint
        ws_url = None
        for _ in range(50):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=1) as r:
                    targets = json.loads(r.read().decode("utf-8"))
                    for t in targets:
                        if t.get("type") == "page" and t.get("webSocketDebuggerUrl"):
                            ws_url = t["webSocketDebuggerUrl"]
                            break
                if ws_url:
                    break
            except Exception:
                time.sleep(0.15)
        assert ws_url, "Failed to connect to headless Chromium CDP"

        cdp = CDPClient(ws_url, timeout=45)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False
        })

        # Navigate and wait for load
        cdp.call("Page.navigate", {"url": file_url})
        time.sleep(2.2)

        # Install runtime error & unhandledrejection collector
        cdp.eval_js("""
        (() => {
          window.__QA_ERRORS__ = [];
          window.addEventListener('error', e => window.__QA_ERRORS__.push('error: ' + (e.message || e)));
          window.addEventListener('unhandledrejection', e => window.__QA_ERRORS__.push('rejection: ' + (e.reason && e.reason.message ? e.reason.message : String(e.reason))));
          return true;
        })()
        """, await_promise=False)

        results = {}

        # ------------------------------------------------------------------
        # SUITE 1: 10 .docx Exam Papers + CET-4 Sample
        # ------------------------------------------------------------------
        s1_items = []
        if docx_dir and os.path.isdir(docx_dir):
            docx_files = sorted(f for f in os.listdir(docx_dir) if f.endswith(".docx"))
            for fname in docx_files:
                fpath = os.path.join(docx_dir, fname)
                with open(fpath, "rb") as f:
                    b64 = base64.b64encode(f.read()).decode("ascii")
                res = cdp.eval_js(f"""
                (async () => {{
                  const bin = atob("{b64}");
                  const u8 = new Uint8Array(bin.length);
                  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
                  const txt = await window.__LD_EXAM_QUIZ__.extractDocxText(u8.buffer);
                  const detected = window.__LD_EXAM_QUIZ__.looksLikeExamPaper(txt);
                  const parsed = window.__LD_EXAM_QUIZ__.autoSplitExamText(txt, {json.dumps(fname)});
                  const items = (parsed && Array.isArray(parsed.sections)) ? parsed.sections : [];
                  const getQ = (it) => (it && it.examQuiz && Array.isArray(it.examQuiz.questions)) ? it.examQuiz.questions : (Array.isArray(it.questions) ? it.questions : []);
                  const totalQ = items.reduce((s, it) => s + getQ(it).length, 0);
                  const zeroQ = items.filter(it => getQ(it).length === 0).length;
                  return {{ file: {json.dumps(fname)}, detected, sections: items.length, totalQ, zeroQ }};
                }})()
                """)
                s1_items.append(res)

        # Synthetic CET-4 Section A/B/C sample
        cet4_sample = """
CET-4 Sample Paper
Section A
Directions: In this section, there is a passage with ten blanks.
Modern cities face growing challenges in managing traffic (26)____ efficiently.
A) congestion B) creation C) culture D) comfort
Section B
Directions: In this section, you are going to read a passage with ten statements attached to it.
[A] Urban planning has shifted toward pedestrian-friendly streets.
[B] Public transit reduces carbon emissions significantly.
36. Cities are redesigning streets for walkers.
37. Mass transit lowers environmental impact.
Section C
Passage One
Questions 46 to 47 are based on the following passage.
Artificial intelligence is reshaping how students practice reading comprehension across universities.
46. What is the passage mainly about?
A) AI in reading education.
B) Campus architecture.
C) Sports management.
D) Library budgets.
47. Who is affected according to the passage?
A) University students.
B) Factory workers.
C) Pilots.
D) Chefs.
参考答案
26. A  36. A  37. B  46. A  47. A
"""
        cet4_res = cdp.eval_js(f"""
        (() => {{
          const txt = {json.dumps(cet4_sample)};
          const detected = window.__LD_EXAM_QUIZ__.looksLikeExamPaper(txt);
          const parsed = window.__LD_EXAM_QUIZ__.autoSplitExamText(txt, "CET4_Sample");
          const items = (parsed && Array.isArray(parsed.sections)) ? parsed.sections : [];
          const getQ = (it) => (it && it.examQuiz && Array.isArray(it.examQuiz.questions)) ? it.examQuiz.questions : (Array.isArray(it.questions) ? it.questions : []);
          const totalQ = items.reduce((s, it) => s + getQ(it).length, 0);
          const zeroQ = items.filter(it => getQ(it).length === 0).length;
          return {{ file: "CET4_Sample", detected, sections: items.length, totalQ, zeroQ }};
        }})()
        """, await_promise=False)
        s1_items.append(cet4_res)
        s1_pass = all(x["detected"] and x["sections"] > 0 and x["zeroQ"] == 0 for x in s1_items)
        results["suite1_exam_import"] = {"pass": s1_pass, "count": len(s1_items), "items": s1_items}

        # ------------------------------------------------------------------
        # SUITE 2: 100-Case Fuzz Test on autoSplitExamText()
        # ------------------------------------------------------------------
        s2 = cdp.eval_js("""
        (() => {
          const payloads = [
            "", "   \\n\\t  ", "A", "1. Hello",
            "<script>window.__XSS_HIT__=1</script>\\nPassage A\\n1. Test?\\nA) <img src=x onerror=window.__XSS_HIT__=2> B) ok",
            "Section I Use of English\\n" + "word ".repeat(2000) + "\\n1. A) a B) b C) c D) d",
            "阅读理解\\n" + "２１．测试全角题号\\nＡ．甲 Ｂ．乙 Ｃ．丙 Ｄ．丁\\n".repeat(15),
            "Part A\\nText 1\\n" + Array.from({length: 40}, (_, i) => (i+1) + ". Q" + i + "\\n[A] x [B] y [C] z [D] w").join("\\n"),
            "参考答案\\n1-20 ABCDA BCDAB CDABC DABCD\\n21-25 EFGAC",
            "Emoji test 🚀📚\\nPassage B\\n1) What?\\nA. yes B. no\\nAnswer: 1.A"
          ];
          let passed = 0, errors = [];
          for (let i = 0; i < 100; i++) {
            const base = payloads[i % payloads.length];
            const mutated = (i < payloads.length) ? base : (base.slice(0, (i * 17) % (base.length + 1)) + "\\n" + (i + 1) + ". " + "x".repeat(i % 40));
            try {
              const out = window.__LD_EXAM_QUIZ__.autoSplitExamText(mutated, "fuzz_" + i);
              if (out && Array.isArray(out.sections)) passed++;
              else errors.push("non-array at " + i);
            } catch (e) {
              errors.push("case " + i + ": " + e.message);
            }
          }
          return { total: 100, passed, errors, xssTriggered: !!window.__XSS_HIT__ };
        })()
        """, await_promise=False)
        results["suite2_fuzz_100"] = {
            "pass": (s2["passed"] == 100 and len(s2["errors"]) == 0 and not s2["xssTriggered"]),
            "detail": s2,
        }

        # ------------------------------------------------------------------
        # SUITE 3: ENV_ADAPTER Offline/Web Probe + Heuristic Fallback
        # ------------------------------------------------------------------
        s3 = cdp.eval_js("""
        (async () => {
          const st = await window.__LD_ENV__.probe(450);
          const h = window.__LD_ENV__.heuristicAnalyze(
            "Although the experiment, which lasted three months, required substantial funding, researchers eventually confirmed the hypothesis."
          );
          return {
            mode: st.mode,
            probed: st.probed,
            services: st.services,
            heuristicMode: h.mode,
            tokenCount: h.tokens.length,
            clauseCount: h.clauses.length,
            buckets: h.buckets,
            hasSpeakFallback: typeof window.__LD_ENV__.speakFallback === "function"
          };
        })()
        """)
        s3_pass = (
            s3["probed"] is True
            and s3["mode"] == "web"
            and s3["services"]["stanza"] is False
            and s3["services"]["listen"] is False
            and s3["heuristicMode"] == "heuristic"
            and s3["tokenCount"] >= 15
            and s3["clauseCount"] >= 2
            and s3["hasSpeakFallback"] is True
        )
        results["suite3_env_adapter"] = {"pass": s3_pass, "detail": s3}

        # ------------------------------------------------------------------
        # SUITE 4: 7-Bucket Weak-Syntax Option B + LCS/Levenshtein Word Diff
        # ------------------------------------------------------------------
        s4 = cdp.eval_js("""
        (() => {
          localStorage.removeItem("ld_sent_weak_syntax_v1");
          const api = window.LD_SENTENCE;
          const samples = [
            { en: "The policy, which sparked heated debate, was passed.", expect: "定语从句" },
            { en: "Although the weather was harsh, they continued climbing.", expect: "状语从句" },
            { en: "Driven by curiosity, she explored every archive, discovering rare letters.", expect: "非谓语动词" },
            { en: "Not only did the team finish early, but they also cut costs.", expect: "倒装与强调" },
            { en: "Had he arrived earlier, he would have caught the train.", expect: "虚拟与情态" },
            { en: "What matters most is whether the data supports the claim.", expect: "名词性从句" },
            { en: "The proposal — however ambitious it seemed — won unanimous approval.", expect: "长难并列与插入" }
          ];
          const classifyOk = samples.every(s => api.classifySentenceBuckets(s.en).includes(s.expect));

          // Option B weighting test: +1 (cap 5), -1, blind_pass instant 0
          const s0 = samples[0].en;
          for (let i = 0; i < 7; i++) api.recordWeakSyntax(s0, "error");
          const afterCap = api.getWeakSyntaxStats(samples).weights["定语从句"];
          api.recordWeakSyntax(s0, "pass");
          const afterDec = api.getWeakSyntaxStats(samples).weights["定语从句"];
          api.recordWeakSyntax(s0, "blind_pass");
          const afterBlind = api.getWeakSyntaxStats(samples).weights["定语从句"] || 0;

          // Interleaved queue test across 3 weighted buckets
          api.recordWeakSyntax(samples[0].en, "error");
          api.recordWeakSyntax(samples[0].en, "error");
          api.recordWeakSyntax(samples[1].en, "error");
          api.recordWeakSyntax(samples[3].en, "error");
          const queue = api.buildWeakInterleavedQueue(samples, null);

          // LCS + Levenshtein Word Diff test
          const diffHtml = api.renderWordDiff(
            "I really recieve the extra important message",
            "I receive the important message",
            true
          );

          return {
            bucketCount: api.WEAK_SYNTAX_BUCKETS.length,
            classifyOk,
            afterCap,
            afterDec,
            afterBlind,
            queueLen: queue.length,
            queueFirstEn: queue[0] ? queue[0].en : "",
            diffHasOk: diffHtml.includes("ldsp-diff-ok"),
            diffHasTypo: diffHtml.includes("ldsp-diff-typo") && diffHtml.includes("recieve") && diffHtml.includes("receive"),
            diffHasExtra: diffHtml.includes("ldsp-diff-extra") && diffHtml.includes("really") && diffHtml.includes("extra"),
            diffMissTest: api.renderWordDiff("I message", "I receive the message", true).includes("ldsp-diff-miss")
          };
        })()
        """, await_promise=False)
        s4_pass = (
            s4["bucketCount"] == 7
            and s4["classifyOk"] is True
            and s4["afterCap"] == 5
            and s4["afterDec"] == 4
            and s4["afterBlind"] == 0
            and s4["queueLen"] >= 3
            and s4["diffHasOk"] is True
            and s4["diffHasTypo"] is True
            and s4["diffHasExtra"] is True
            and s4["diffMissTest"] is True
        )
        results["suite4_weak_syntax_and_lcs_diff"] = {"pass": s4_pass, "detail": s4}

        # ------------------------------------------------------------------
        # SUITE 5: 3-Tier Sketchy SVG Visual Encoding Engine
        # ------------------------------------------------------------------
        s5 = cdp.eval_js("""
        (() => {
          const vc = window.__LD_VISUAL_CARD__;
          const host = document.createElement("div");
          host.id = "__qa_visual_host__";
          host.style.cssText = "position:fixed;top:10px;left:10px;z-index:99999;background:#fff;";
          document.body.appendChild(host);

          const cases = [
            { word: "transport", expectTier: 1, expectKind: "etymology" },
            { word: "through", expectTier: 2, expectKind: "schema" },
            { word: "bicycle", expectTier: 3, expectKind: "pictogram" }
          ];
          const out = cases.map(c => {
            const info = vc.classify(c.word);
            const svgEl = vc.mountCard(host, c.word);
            const rect = svgEl ? svgEl.getBoundingClientRect() : { width: 0, height: 0 };
            return {
              word: c.word,
              tier: info.tier,
              kind: info.kind,
              okTier: info.tier === c.expectTier && info.kind === c.expectKind,
              rendered: !!(svgEl && rect.width >= 300 && rect.height >= 150)
            };
          });
          host.remove();
          return out;
        })()
        """, await_promise=False)
        s5_pass = all(x["okTier"] and x["rendered"] for x in s5)
        results["suite5_visual_encoding_3tier"] = {"pass": s5_pass, "detail": s5}

        # ------------------------------------------------------------------
        # SUITE 6: Desktop (1440x900) & Mobile (480x844) Sanity + 0 JS Errors
        # ------------------------------------------------------------------
        desk = cdp.eval_js("""
        (() => ({
          innerW: window.innerWidth,
          scrollW: document.documentElement.scrollWidth,
          overflowX: document.documentElement.scrollWidth - window.innerWidth
        }))()
        """, await_promise=False)

        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 480, "height": 844, "deviceScaleFactor": 2, "mobile": True
        })
        time.sleep(0.4)
        mob = cdp.eval_js("""
        (() => ({
          innerW: window.innerWidth,
          scrollW: document.documentElement.scrollWidth,
          overflowX: document.documentElement.scrollWidth - window.innerWidth,
          qaErrors: window.__QA_ERRORS__ || []
        }))()
        """, await_promise=False)

        cdp_exceptions = [
            e for e in cdp.events if e.get("method") == "Runtime.exceptionThrown"
        ]
        s6_pass = (
            desk["overflowX"] <= 4
            and mob["overflowX"] <= 4
            and len(mob["qaErrors"]) == 0
            and len(cdp_exceptions) == 0
        )
        results["suite6_responsive_and_zero_errors"] = {
            "pass": s6_pass,
            "desktop": desk,
            "mobile": mob,
            "cdpExceptionCount": len(cdp_exceptions),
        }


        # ------------------------------------------------------------------
        # SUITE 7: Live speak_server.py HTTP + WAV Upload + Frontend Panel E2E
        # ------------------------------------------------------------------
        speak_script = os.path.join(os.path.dirname(html_abs), "speak_server.py")
        s7_res = {"skipped": True}
        if os.path.exists(speak_script):
            speak_port = find_free_port()
            s_env = os.environ.copy()
            s_env["SPEAK_HOST"] = "127.0.0.1"
            s_env["SPEAK_PORT"] = str(speak_port)
            s_proc = subprocess.Popen(
                [sys.executable, speak_script],
                env=s_env,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            try:
                srv_ok = False
                for _ in range(45):
                    try:
                        with urllib.request.urlopen(f"http://127.0.0.1:{speak_port}/api/speak/health", timeout=1) as hr:
                            if json.loads(hr.read().decode("utf-8")).get("ok"):
                                srv_ok = True
                                break
                    except Exception:
                        time.sleep(0.2)
                if srv_ok:
                    s7_detail = cdp.eval_js(f"""
                    (async () => {{
                      const base = "http://127.0.0.1:{speak_port}/api/speak";
                      const st = await window.__LD_ENV__.probeSpeak(base, 1200);
                      const sr = 16000, secs = 2.0, n = sr * secs;
                      const buf = new ArrayBuffer(44 + n * 2);
                      const v = new DataView(buf);
                      const wStr = (o, s) => {{ for (let i=0;i<s.length;i++) v.setUint8(o+i, s.charCodeAt(i)); }};
                      wStr(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); wStr(8, "WAVE");
                      wStr(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
                      v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
                      v.setUint16(32, 2, true); v.setUint16(34, 16, true); wStr(36, "data");
                      v.setUint32(40, n * 2, true);
                      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.sin(i * 0.08) * 5000), true);
                      const wavBlob = new Blob([buf], {{ type: "audio/wav" }});
                      const asr = await window.LD_SPEAKING.assessAudioBlob(
                        wavBlob,
                        "Would you mind if I opened the window a bit?",
                        {{ serverBase: base, accent: "us", filename: "qa.wav", transcriptHint: "Would you mind if I opend the extra window" }}
                      );
                      const panelHtml = window.LD_SPEAKING.renderAsrPanelHtml(asr, false);
                      return {{
                        online: !!(st && st.online),
                        ok: !!(asr && asr.ok),
                        duration: asr && asr.duration_sec,
                        overall: asr && asr.overall_score,
                        wpm: asr && asr.wpm,
                        hasPanel: panelHtml.includes("sp-asr-panel") && panelHtml.includes("sp-asr-w-ok") && panelHtml.includes("sp-asr-w-typo") && panelHtml.includes("sp-asr-w-extra") && panelHtml.includes("sp-asr-w-miss")
                      }};
                    }})()
                    """)
                    s7_pass = bool(
                        s7_detail["online"]
                        and s7_detail["ok"]
                        and s7_detail["duration"] == 2.0
                        and s7_detail["wpm"] > 0
                        and s7_detail["hasPanel"]
                    )
                    s7_res = {"pass": s7_pass, "detail": s7_detail}
                else:
                    s7_res = {"pass": False, "error": "speak_server failed to start"}
            finally:
                s_proc.terminate()
                try:
                    s_proc.wait(timeout=5)
                except Exception:
                    s_proc.kill()
            results["suite7_speaking_asr_e2e"] = s7_res


        # ------------------------------------------------------------------
        # SUITE 8: Light + Dark Theme Contrast & Undefined-CSS-Var Guard
        # ------------------------------------------------------------------
        s8 = cdp.eval_js("""
        (() => {
          function parseRgb(str) {
            const m = String(str || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
            return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
          }
          function lum(r, g, b) {
            const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
          }
          function cr(fg, bg) {
            const l1 = lum(fg[0], fg[1], fg[2]), l2 = lum(bg[0], bg[1], bg[2]);
            return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
          }
          function checkSliceInput(isDark) {
            document.body.classList.toggle("is-app-dark", isDark);
            const host = document.getElementById("sliceInfoText") || document.body;
            const probe = document.createElement("input");
            probe.type = "number";
            probe.className = "slice-inline-inp";
            probe.value = "100";
            host.appendChild(probe);
            const cs = getComputedStyle(probe);
            const fg = parseRgb(cs.color), bg = parseRgb(cs.backgroundColor);
            const ratio = (fg && bg) ? cr(fg, bg) : 0;
            const rootSurface = getComputedStyle(document.body).getPropertyValue("--ui-surface").trim();
            probe.remove();
            return { isDark, color: cs.color, bg: cs.backgroundColor, ratio, rootSurface };
          }
          const lightCheck = checkSliceInput(false);
          const darkCheck = checkSliceInput(true);
          document.body.classList.remove("is-app-dark");
          return { lightCheck, darkCheck };
        })()
        """, await_promise=False)
        s8_pass = (
            s8["lightCheck"]["ratio"] >= 7.0
            and s8["darkCheck"]["ratio"] >= 7.0
            and bool(s8["lightCheck"]["rootSurface"])
            and bool(s8["darkCheck"]["rootSurface"])
        )
        results["suite8_theme_contrast_guard"] = {"pass": s8_pass, "detail": s8}

        # ------------------------------------------------------------------
        # SUITE 9: GitHub Gist Zero-Cost Cloud Auto-Sync (Bidirectional Merge)
        # ------------------------------------------------------------------
        s9 = cdp.eval_js("""
        (async () => {
          const hasUi = !!(document.getElementById("gsGistTokenInp") && document.getElementById("gsGistIdInp") && document.getElementById("gsGistSyncNowBtn"));
          const hasApi = !!(window.__LD_GIST_SYNC__ && typeof window.__LD_GIST_SYNC__.syncNow === "function");
          if (!hasUi || !hasApi) return { hasUi, hasApi, ok: false };
          const origFetch = window.fetch;
          let patchedPayload = null;
          window.fetch = async function(url, opts) {
            const u = String(url || "");
            const m = (opts && opts.method) || "GET";
            if (u.includes("api.github.com/gists?per_page=100") && m === "GET") {
              return new Response(JSON.stringify([{ id: "mock_gist_001", files: { "lets_do_it_sync_v3.json": {} } }]), { status: 200 });
            }
            if (u.includes("api.github.com/gists/mock_gist_001") && m === "GET") {
              const remote = {
                version: 3,
                yellow: { "9999": 1 },
                learned: { "9999": "2027-01-01" },
                encounter: { "9999": { s: 4, w: 1 } },
                customWords: [[99999, "serendipity_sync_test", "/s/", "ser", "n. 同步测试词", "", 0, "", [0], [], ["","","","","",""]]],
                newCollectedWords: [{ w: "ephemeral_oov_sync", phon: "/i/", mean: "adj. 新收词同步测试" }]
              };
              return new Response(JSON.stringify({ id: "mock_gist_001", files: { "lets_do_it_sync_v3.json": { content: JSON.stringify(remote), truncated: false } } }), { status: 200 });
            }
            if (u.includes("api.github.com/gists/mock_gist_001") && m === "PATCH") {
              const body = JSON.parse(opts.body || "{}");
              patchedPayload = JSON.parse(body.files["lets_do_it_sync_v3.json"].content);
              return new Response(JSON.stringify({ id: "mock_gist_001" }), { status: 200 });
            }
            return origFetch.apply(this, arguments);
          };
          try {
            document.getElementById("gsGistTokenInp").value = "ghp_mock_test_token";
            document.getElementById("gsGistIdInp").value = "";
            const res = await window.__LD_GIST_SYNC__.syncNow({ silent: true });
            const savedCw = JSON.parse(localStorage.getItem("vocab_custom_words_v1") || "[]");
            const hasMergedWord = savedCw.some(r => r && r[1] === "serendipity_sync_test");
            const savedYellow = JSON.parse(localStorage.getItem("vocab_web_yellow_v1") || "{}");
            const savedNw = JSON.parse(localStorage.getItem("ld_new_collected_words_v1") || "[]");
            const hasMergedNewWord = savedNw.some(r => r && r.w === "ephemeral_oov_sync");
            // cleanup mock token
            localStorage.removeItem("ld_gist_sync_cfg_v1");
            return {
              hasUi, hasApi,
              ok: !!(res && res.ok),
              gistId: res && res.gistId,
              hasMergedWord,
              hasMergedNewWord,
              hasMergedYellow: !!savedYellow["9999"],
              patchedCustomCount: patchedPayload ? (patchedPayload.customWords || []).length : 0,
              patchedNewWordCount: patchedPayload ? (patchedPayload.newCollectedWords || []).length : 0
            };
          } finally {
            window.fetch = origFetch;
          }
        })()
        """, await_promise=True)
        s9_pass = bool(s9.get("ok") and s9.get("gistId") == "mock_gist_001" and s9.get("hasMergedWord") and s9.get("hasMergedNewWord") and s9.get("hasMergedYellow") and s9.get("patchedCustomCount", 0) >= 1 and s9.get("patchedNewWordCount", 0) >= 1)
        results["suite9_gist_cloud_sync"] = {"pass": s9_pass, "detail": s9}

        # ------------------------------------------------------------------
        # SUITE 10: Full 7-Tab Click-Through + Mobile 390px Overflow Guard
        # ------------------------------------------------------------------
        tab_ids = [
            ("背词", "openFilterBtn"),
            ("精读", "openReaderBtn"),
            ("精听", "openListenBtn"),
            ("词根", "openRootsBtn"),
            ("练习", "openStudyBtn"),
            ("词典", "openDictBtn"),
            ("统计", "openStatsBtn"),
        ]
        s10_tabs = {}
        s10_ok = True
        for tname, tid in tab_ids:
            cdp.call("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False})
            clicked = cdp.eval_js(f'(() => {{ const b = document.getElementById({json.dumps(tid)}); if (!b) return false; b.click(); return true; }})()')
            time.sleep(0.2)
            desk_ov = cdp.eval_js("Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")
            cdp.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True})
            time.sleep(0.15)
            mob_ov = cdp.eval_js("Math.max(0, document.documentElement.scrollWidth - window.innerWidth)")
            ok_tab = bool(clicked and desk_ov == 0 and mob_ov == 0)
            if not ok_tab:
                s10_ok = False
            s10_tabs[tname] = {"clicked": bool(clicked), "desktopOverflow": desk_ov, "mobile390Overflow": mob_ov}
        cdp.call("Emulation.clearDeviceMetricsOverride")
        results["suite10_full_7tabs_mobile"] = {"pass": s10_ok, "detail": s10_tabs}

        all_pass = all(v["pass"] for v in results.values())
        print(json.dumps({"all_pass": all_pass, "results": results}, ensure_ascii=False, indent=2))
        return 0 if all_pass else 1
    finally:
        if cdp:
            cdp.close()
        try:
            proc.terminate()
            proc.wait(timeout=5)
        except Exception:
            try:
                proc.kill()
            except Exception:
                pass


if __name__ == "__main__":
    default_html = os.path.join(os.path.dirname(os.path.abspath(__file__)), "let's do it.html")
    html_arg = sys.argv[1] if len(sys.argv) > 1 else default_html
    docx_arg = sys.argv[2] if len(sys.argv) > 2 else None
    sys.exit(run_qa(html_arg, docx_arg))
