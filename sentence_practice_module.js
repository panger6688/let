/*
 * sentence_practice_module.js v3.5.0
 * Sentence-First Borderless Big-Type Practice Module for let's do it.html
 * Folded Inner-Page Modes: 语块 (Phrasal / Prepositional / Collocation Cloze) | 重组 (Sense-Group Scramble) | 回译 (Delayed Translation + Word Diff)
 * Universal Blind-Listening Toggle (先听后看) + Full-Mode SRS Write-Back + 1.65px Unified Minimal Line SVG Icons
 */
(function (root) {
  "use strict";
(function initUnifiedShortcutTooltip(w) {
  if (w.__LD_TIP_INSTALLED__) return;
  w.__LD_TIP_INSTALLED__ = true;

  var STYLE_ID = "ldGlobalTipStyle";
  if (!document.getElementById(STYLE_ID)) {
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = "#ldGlobalTip {\n  position: fixed;\n  z-index: 99999;\n  left: 0;\n  top: 0;\n  pointer-events: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 8px;\n  border-radius: 5px;\n  background: #181d26;\n  color: #f4f6f9;\n  border: 1px solid rgba(255, 255, 255, 0.09);\n  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18), 0 1px 2px rgba(15, 23, 42, 0.10);\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  font-size: 11.5px;\n  font-weight: 500;\n  line-height: 1.25;\n  letter-spacing: 0.01em;\n  white-space: nowrap;\n  max-width: 260px;\n  opacity: 0;\n  transform: translate3d(0, 3px, 0);\n  transition: opacity 0.11s ease, transform 0.11s ease;\n  visibility: hidden;\n}\n#ldGlobalTip.is-below {\n  transform: translate3d(0, -3px, 0);\n}\n#ldGlobalTip.is-show {\n  opacity: 1;\n  transform: translate3d(0, 0, 0);\n  visibility: visible;\n}\nbody.is-app-dark #ldGlobalTip {\n  background: #2c2a26;\n  color: #f3f0e8;\n  border-color: #48443d;\n  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.48), 0 1px 3px rgba(0, 0, 0, 0.30);\n}\n#ldGlobalTip .ldtip-lbl {\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n#ldGlobalTip .ldtip-keys {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  flex-shrink: 0;\n}\n#ldGlobalTip .ldtip-kbd {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 17px;\n  height: 17px;\n  padding: 0 4px;\n  border-radius: 3px;\n  background: rgba(255, 255, 255, 0.11);\n  border: 1px solid rgba(255, 255, 255, 0.18);\n  box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.28);\n  color: #ffffff;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 10.5px;\n  font-weight: 600;\n  line-height: 1;\n}\nbody.is-app-dark #ldGlobalTip .ldtip-kbd {\n  background: rgba(255, 255, 255, 0.09);\n  border-color: rgba(255, 255, 255, 0.16);\n  color: #f7f4ec;\n}\n#ldGlobalTip .ldtip-sep {\n  font-size: 10px;\n  color: rgba(255, 255, 255, 0.48);\n  line-height: 1;\n}\n@media (prefers-reduced-motion: reduce) {\n  #ldGlobalTip { transition: none; transform: none !important; }\n}";
    document.head.appendChild(st);
  }

  var tipEl = null;
  var curTarget = null;
  var showTimer = null;
  var warmUntil = 0;

  function ensureEl() {
    if (tipEl && tipEl.parentNode) return tipEl;
    tipEl = document.createElement("div");
    tipEl.id = "ldGlobalTip";
    tipEl.setAttribute("role", "tooltip");
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;";
    });
  }

  function parseSpec(el) {
    if (!el || el.nodeType !== 1) return null;
    var rawTitleAttr = el.getAttribute("title");
    if (rawTitleAttr !== null) {
      el.setAttribute("data-ld-title", rawTitleAttr);
      el.removeAttribute("title");
    }
    if (typeof window.__getGlobalTipMode === "function" && window.__getGlobalTipMode() !== "all") {
      return null;
    }
    var explicitTip = el.getAttribute("data-tip");
    var explicitKbd = el.getAttribute("data-kbd");
    if (explicitTip !== null) {
      return { label: explicitTip.trim(), kbd: (explicitKbd || "").trim() };
    }
    var raw = rawTitleAttr !== null ? rawTitleAttr : el.getAttribute("data-ld-title");
    if (!raw || !raw.trim()) return null;
    var s = raw.trim();
    // Parse trailing "(快捷键 XXX)" or "(XXX)" shortcut notation
    var m = s.match(/^(.*?)\s*[\(（]\s*(?:快捷键\s*)?([A-Za-z0-9\[\]\-\+\/\~\=\s↑↓←→]+?)\s*[\)）]$/);
    if (m && m[1].trim() && m[2].trim().length <= 18) {
      return { label: m[1].trim(), kbd: m[2].trim() };
    }
    return { label: s, kbd: "" };
  }

  function renderKeysHtml(kbdStr) {
    if (!kbdStr) return "";
    var alts = kbdStr.split(/\s*\/\s*/).filter(Boolean);
    var parts = [];
    for (var i = 0; i < alts.length; i++) {
      if (i > 0) parts.push('<span class="ldtip-sep">/</span>');
      var seg = alts[i].trim();
      var combos = seg.split(/\s*\+\s*/).filter(Boolean);
      for (var j = 0; j < combos.length; j++) {
        if (j > 0) parts.push('<span class="ldtip-sep">+</span>');
        parts.push('<kbd class="ldtip-kbd">' + escHtml(combos[j]) + '</kbd>');
      }
    }
    return '<span class="ldtip-keys">' + parts.join("") + '</span>';
  }

  function findTarget(node) {
    var cur = node;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (cur.nodeType === 1 && (cur.hasAttribute("data-tip") || cur.hasAttribute("title") || cur.hasAttribute("data-ld-title"))) {
        return cur;
      }
      cur = cur.parentNode;
    }
    return null;
  }

  function positionTip(el) {
    var box = ensureEl();
    var rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) { hide(true); return; }
    var bw = box.offsetWidth;
    var bh = box.offsetHeight;
    var gap = 7;
    var margin = 8;
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;

    var below = rect.top < bh + gap + 8;
    var top = below ? (rect.bottom + gap) : (rect.top - bh - gap);
    if (below && top + bh > vh - margin) {
      top = Math.max(margin, rect.top - bh - gap);
      below = false;
    }
    var left = rect.left + (rect.width - bw) / 2;
    if (left < margin) left = margin;
    if (left + bw > vw - margin) left = Math.max(margin, vw - bw - margin);

    box.classList.toggle("is-below", below);
    box.style.left = Math.round(left) + "px";
    box.style.top = Math.round(top) + "px";
  }

  function showFor(el) {
    var spec = parseSpec(el);
    if (!spec || (!spec.label && !spec.kbd)) { hide(true); return; }
    var box = ensureEl();
    box.innerHTML = (spec.label ? '<span class="ldtip-lbl">' + escHtml(spec.label) + '</span>' : '') + renderKeysHtml(spec.kbd);
    box.classList.remove("is-show");
    // Measure off-frame then show
    positionTip(el);
    box.classList.add("is-show");
  }

  function scheduleShow(el) {
    if (showTimer) { clearTimeout(showTimer); showTimer = null; }
    curTarget = el;
    // Immediately suppress native title on hover entry
    if (el.hasAttribute("title")) {
      el.setAttribute("data-ld-title", el.getAttribute("title"));
      el.removeAttribute("title");
    }
    var now = Date.now();
    var delay = now < warmUntil ? 0 : 140;
    if (delay === 0) {
      showFor(el);
    } else {
      showTimer = setTimeout(function () {
        showTimer = null;
        if (curTarget === el && document.body.contains(el)) showFor(el);
      }, delay);
    }
  }

  function hide(immediate) {
    if (showTimer) { clearTimeout(showTimer); showTimer = null; }
    if (tipEl && tipEl.classList.contains("is-show")) {
      warmUntil = Date.now() + 300;
      tipEl.classList.remove("is-show");
    }
    if (immediate) curTarget = null;
  }

  document.addEventListener("pointerover", function (e) {
    if (e.pointerType === "touch") return;
    var t = findTarget(e.target);
    if (!t) {
      if (curTarget) { curTarget = null; hide(false); }
      return;
    }
    if (t !== curTarget) scheduleShow(t);
  }, true);

  document.addEventListener("pointerout", function (e) {
    if (!curTarget) return;
    var next = findTarget(e.relatedTarget);
    if (next !== curTarget) {
      curTarget = null;
      hide(false);
    }
  }, true);

  document.addEventListener("pointerdown", function () { hide(true); }, true);
  document.addEventListener("keydown", function () { hide(true); }, true);
  window.addEventListener("scroll", function () { hide(true); }, true);
  window.addEventListener("blur", function () { hide(true); });

  w.__LD_TIP__ = { hide: function () { hide(true); }, showFor: showFor };
})(window);


  var LS_CUSTOM = "ld_sent_custom_v1";
  var LS_SKEL_CACHE = "ld_sent_skel_v1";
  var LS_PRACTICE_CFG = "ld_practice_cfg_v1";
  var LS_ACCENT = "ld_accent_v1";

  var ICONS = {
    panelLeft: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    panelRight: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="15" y1="3" x2="15" y2="21"/></svg>',
    volume: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>',
    repeat: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    star: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
    starFill: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
    chevRight: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    chevDown: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    prev: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    next: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    check: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    eye: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>',
    swapHoriz: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>',
    micSm: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>',
    volSm: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    sparkSm: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>',
    bulb: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2v.3h6v-.3c0-.8.3-1.5 1-2A7 7 0 0 0 12 2z"/></svg>',
    ear: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/></svg>',
    swap: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 5h18"/><polyline points="7 23 3 19 7 15"/><path d="M21 19H3"/></svg>',
    rotateCcw: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    plus: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    trash: '<svg class="ldsp-ic ldsp-ic-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    x: '<svg class="ldsp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  var MODE_META = [
    ["chunk", "语块"],
    ["scramble", "重组"],
    ["trans", "回译"]
  ];

  var FOLDER_COLORS = ["#7ea6f6", "#74c69d", "#e5a95c", "#d4a5e8", "#6ec6c8"];

  // High-frequency phrasal verbs, prepositional frames, and collocation patterns
  var CHUNK_PATTERNS = [
    { re: /\b(?:in terms of|in favor of|in contrast to|on the basis of|at the expense of|with regard to|as a result of|in response to|in addition to|on behalf of|for the sake of|in line with|in spite of|on the verge of|at the heart of)\b/i, tag: "介词" },
    { re: /\b(?:bounce|bounced|bounces|come|came|comes|cut|keep|kept|end|ended|figure|figured|point|pointed|carry|carried|bring|brought|turn|turned|break|broke|put|set|take|took|give|gave|make|made|account|accounts|accounted|contribute|contributes|contributed|lead|leads|led|result|results|resulted|rely|relies|relied|focus|focuses|focused|depend|depends|depended|insist|insists|comply|complies|cope|copes|deal|deals|dealt|stem|stems|derive|derives|adapt|adapts|adhere|adheres|respond|responds|refer|refers|attribute|attributed)\s+(?:up\s+with|up\s+for|back\s+on|for|to|in|on|with|from|about|out|up|over|off|down|back)\b/i, tag: "搭配" },
    { re: /\b(?:compared|associated|consistent|familiar|faced|equipped|concerned|linked|connected|combined)\s+(?:with|to|by|about)\b/i, tag: "介词" },
    { re: /\b(?:due to|prior to|subject to|regardless of|contrary to|according to|thanks to|apart from|aside from|instead of|because of|rather than|other than|as well as)\b/i, tag: "介词" },
    { re: /\b(?:approach|access|key|solution|response|barrier|obstacle|alternative|commitment|exposure|resistance)\s+to\b/i, tag: "介词" },
    { re: /\b(?:the\s+)?(?:impact|effect|consequence|cost|risk|rate|level|role|scope|lack|pace|burden)\s+of\b/i, tag: "名搭" },
    { re: /\b(?:aims?|aimed|tends?|tended|fails?|failed|seeks?|sought|strives?|managed?|manages?|continues?|continued|threatens?|helps?|helped)\s+to\b/i, tag: "框架" },
    { re: /\b(?:before|after|during|without|despite|through|under|within|beyond|amid)\s+(?:the\s+|a\s+|an\s+)?[a-z]+\b/i, tag: "介词" }
  ];

  var SPLIT_STARTERS = {
    in:1,on:1,at:1,to:1,for:1,with:1,from:1,by:1,before:1,after:1,during:1,without:1,despite:1,through:1,under:1,over:1,between:1,against:1,into:1,that:1,which:1,who:1,where:1,when:1,while:1,although:1,though:1,because:1,unless:1,until:1,if:1,and:1,but:1,or:1,so:1,yet:1
  };

  var state = {
    mounted: false,
    open: false,
    mode: "chunk", // "chunk" | "scramble" | "trans"
    scope: "due", // "due" | "star" | "yellow" | "all" | "art:<id>" | "custom:<id>"
    idx: 0,
    leftOpen: true,
    rightOpen: false,
    blind: false,
    modeMenuOpen: false,
    modalMode: null,
    pool: [],
    queue: [],
    folderCollapsed: {},
    expandedFolder: "",
    sbSearch: "",
    sbShowAllFolders: false,
    folderCache: [],
    // Mode 1: Chunk Cloze transient
    chunkVal: "",
    chunkStatus: "", // "" | "ok" | "err"
    chunkHadAssist: false,
    // Mode 2: Sense-Group & Backbone Scramble transient
    scramStyle: "backbone", // "backbone" | "linear"
    scramSkel: null,
    scramPhase: "core", // "core" | "details"
    scramSlots: [],
    scramActiveSlot: -1,
    scramFeedbackMsg: "",
    scramShake: false,
    scramWrongPickIdx: -1,
    scramHostPulse: false,
    scramHintTier: 0,
    scramInspectSlot: -1,
    scramLastPlacedSlot: -1,
    scramSwapSlot: -1,
    scramBlind: false,
    scramCardEntered: false,
    scramSpeakFlash: "",
    skelAiScope: "cur", // "cur" | "batch"
    skelAiBusy: false,
    skelAiErr: "",
    skelAiInfo: "",
    skelAiPaste: "",
    scramShuffled: [],
    scramPicked: [], // indices into scramShuffled
    scramStatus: "", // "" | "ok" | "err"
    scramHadErr: false,
    // Mode 3: Translation transient (free + in-place fix + wordlock)
    transDir: "zh2en",
    transInputMode: "free", // "free" | "wordlock"
    transVal: "",
    hintLevel: 0,
    transChecked: false,
    transFixMode: false,
    transSlots: [],
    transActiveSlot: 0,
    transSlotDone: false,
    loopOn: false
  };

  var _loopTimer = null;
  var _activeAudio = null;
  var _styleInjected = false;

  // === CSS (100% Host CSS Variable Inherited) ===
  function injectStyle() {
    if (_styleInjected || document.getElementById("ldsp-style")) return;
    _styleInjected = true;
    var css = [
      ".ldsp-root{display:flex;width:100%;height:100%;min-height:0;background:var(--ui-sheet,#fff);color:var(--ui-ink,#181d26);position:relative;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC','Inter',sans-serif;}",
      ".ldsp-ic{width:15px;height:15px;display:inline-block;vertical-align:-2px;flex-shrink:0;}",
      ".ldsp-ic-sm{width:13px;height:13px;}",

      /* Left 220px Sidebar */
      ".ldsp-sb{width:var(--sys-nav-w,220px);flex-shrink:0;background:var(--ui-subtle,#fafbfc);border-right:1px solid var(--ui-rule,#e4e8ee);display:flex;flex-direction:column;min-height:0;transition:width .18s ease,opacity .14s ease;}",
      ".ldsp-sb.collapsed{width:0;overflow:hidden;border-right-color:transparent;opacity:0;}",
      ".ldsp-sb-head{height:38px;padding:0 8px 0 12px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);flex-shrink:0;gap:6px;}",
      ".ldsp-sb-title{font-size:12px;font-weight:600;color:var(--ui-sub,#546072);}",
      ".ldsp-sb-acts{display:flex;align-items:center;gap:2px;}",
      ".ldsp-sb-add{height:24px;padding:0 7px;border:none;border-radius:5px;background:transparent;color:var(--ui-sub,#546072);font-size:12px;display:inline-flex;align-items:center;gap:3px;cursor:pointer;}",
      ".ldsp-sb-add:hover{background:var(--ui-hover,rgba(20,25,35,.04));color:var(--ui-ink,#181d26);}",
      ".ldsp-sb-body{flex:1;overflow-y:auto;padding:8px 6px 12px;}",
      ".ldsp-sb-item{width:100%;height:30px;padding:0 8px;border:none;border-radius:5px;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;display:flex;align-items:center;gap:7px;cursor:pointer;text-align:left;transition:background .12s,color .12s;}",
      ".ldsp-sb-item:hover{background:var(--ui-hover,rgba(20,25,35,.04));color:var(--ui-ink,#181d26);}",
      ".ldsp-sb-item.active{background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-sb-lbl{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
      ".ldsp-sb-cnt{font-family:'SFMono-Regular',ui-monospace,Menlo,monospace;font-size:11px;color:var(--ui-dim,#7b8698);}",
      ".ldsp-sb-item.active .ldsp-sb-cnt{color:var(--ui-accent,#1e46b8);}",
      ".ldsp-dot{width:7px;height:7px;border-radius:2px;flex-shrink:0;}",
      ".ldsp-dot.round{border-radius:50%;}",
      ".ldsp-sep{height:1px;background:var(--ui-rule-soft,#eef1f5);margin:7px 6px;}",
      ".ldsp-sb-search-wrap{padding:2px 2px 6px;}",
      ".ldsp-sb-search{width:100%;height:28px;padding:0 8px;border:1px solid var(--ui-rule,#e4e8ee);border-radius:5px;background:var(--ui-sheet,#fff);color:var(--ui-ink,#181d26);font-size:12px;font-family:inherit;outline:none;box-sizing:border-box;}",
      ".ldsp-sb-search:focus{border-color:var(--ui-accent,#1e46b8);}",
      ".ldsp-sb-more{width:100%;height:28px;margin-top:4px;border:1px dashed var(--ui-rule,#e4e8ee);border-radius:5px;background:transparent;color:var(--ui-dim,#7b8698);font-size:11.5px;cursor:pointer;font-family:inherit;}",
      ".ldsp-sb-more:hover{color:var(--ui-ink,#181d26);border-color:var(--ui-sub,#546072);}",
      ".ldsp-folder{width:100%;height:29px;padding:0 6px;border:none;border-radius:5px;background:transparent;color:var(--ui-ink,#181d26);font-size:12.5px;font-weight:500;display:flex;align-items:center;gap:6px;cursor:pointer;text-align:left;}",
      ".ldsp-folder:hover{background:var(--ui-hover,rgba(20,25,35,.04));}",
      ".ldsp-folder.active{background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);}",
      ".ldsp-sub{padding-left:18px;margin:1px 0 4px;}",
      ".ldsp-sub-item{width:100%;height:27px;padding:0 8px;border:none;border-radius:5px;background:transparent;color:var(--ui-sub,#546072);font-size:12px;display:flex;align-items:center;gap:7px;cursor:pointer;text-align:left;}",
      ".ldsp-sub-dot{width:4px;height:4px;border-radius:50%;flex-shrink:0;opacity:.85;}",
      ".ldsp-sub-item:hover{background:var(--ui-hover,rgba(20,25,35,.04));color:var(--ui-ink,#181d26);}",
      ".ldsp-sub-item.active{background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-sub-del{opacity:0;border:none;background:transparent;color:var(--ui-dim,#7b8698);cursor:pointer;padding:2px;display:inline-flex;border-radius:4px;}",
      ".ldsp-sub-item:hover .ldsp-sub-del{opacity:1;}",
      ".ldsp-sub-del:hover{color:var(--ui-danger,#c0392b);background:rgba(192,57,43,.09);}",

      /* Center Borderless Stage + 38px Inner Topbar */
      ".ldsp-main{flex:1;min-width:0;display:flex;flex-direction:column;background:var(--ui-sheet,#fff);position:relative;}",
      ".ldsp-inbar{height:38px;flex-shrink:0;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);background:var(--ui-sheet,#fff);gap:8px;position:relative;z-index:8;}",
      ".ldsp-inbar-left{display:flex;align-items:center;gap:6px;position:relative;}",
      ".ldsp-vsep{width:1px;height:14px;background:var(--ui-rule,#e4e8ee);margin:0 2px;flex-shrink:0;}",
      ".ldsp-prog{height:2px;width:100%;background:var(--ui-rule-soft,#eef1f5);flex-shrink:0;}",
      ".ldsp-prog-fill{height:100%;width:0%;background:var(--ui-accent,#1e46b8);transition:width .22s ease;}",
      ".ldsp-inbar-right{display:flex;align-items:center;gap:6px;}",
      ".ldsp-mode-wrap{position:relative;display:inline-flex;align-items:center;}",
      ".ldsp-mode-trigger{height:28px;padding:0 6px 0 8px;border:none;border-radius:4px;background:transparent;color:var(--ui-ink,#181d26);font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:4px;cursor:pointer;transition:background .12s,color .12s;}",
      ".ldsp-mode-trigger:hover,.ldsp-mode-trigger.open{background:var(--ui-hover,rgba(20,25,35,.05));color:var(--ui-accent,#1e46b8);}",
      ".ldsp-mode-pop{position:absolute;top:calc(100% + 4px);left:0;min-width:124px;padding:4px;border-radius:6px;background:var(--ui-sheet,#fff);border:1px solid var(--ui-rule,#e4e8ee);box-shadow:0 6px 18px rgba(15,20,30,.10);display:flex;flex-direction:column;gap:2px;z-index:30;}",
      ".ldsp-mode-opt{width:100%;height:30px;padding:0 10px;border:none;border-radius:5px;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;display:flex;align-items:center;justify-content:space-between;cursor:pointer;text-align:left;}",
      ".ldsp-mode-opt:hover{background:var(--ui-hover,rgba(20,25,35,.04));color:var(--ui-ink,#181d26);}",
      ".ldsp-mode-opt.active{background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-count{font-family:'SFMono-Regular',ui-monospace,Menlo,monospace;font-size:12px;color:var(--ui-dim,#7b8698);padding:0 4px;}",

      ".ldsp-scroll{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 44px 38px;}",
      ".ldsp-inner{width:100%;max-width:880px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:22px;}",
      ".ldsp-micro{display:inline-flex;align-items:center;gap:8px;color:var(--ui-dim,#7b8698);font-size:13px;flex-wrap:wrap;justify-content:center;}",
      ".ldsp-src-tag{display:inline-flex;align-items:center;padding:1px 6px;border-radius:4px;font-size:11px;font-weight:500;color:var(--ui-sub,#546072);background:var(--ui-wash,#eff1f5);border:1px solid var(--ui-rule,#e4e8ee);line-height:1.45;}",
      ".ldsp-swap-btn{display:inline-flex;align-items:center;gap:4px;padding:1px 6px;border-radius:4px;border:none;background:transparent;color:var(--ui-accent,#1e46b8);font-size:11.5px;font-weight:500;cursor:pointer;font-family:inherit;line-height:1.45;transition:background .12s,color .12s;}",
      ".ldsp-swap-btn:hover{background:var(--ui-wash,#eff1f5);}",
      ".ldsp-fb-mean{color:var(--ui-sub,#546072);font-size:13px;font-weight:400;margin-left:4px;}",
      ".ldsp-dr-cand{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;padding:7px 9px;margin-bottom:5px;border-radius:5px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);cursor:pointer;font-family:inherit;transition:border-color .12s,background .12s;}",
      ".ldsp-dr-cand:hover{border-color:var(--ui-accent,#1e46b8);background:var(--ui-sheet,#ffffff);}",
      ".ldsp-dr-cand.is-active{border-color:var(--ui-accent,#1e46b8);background:rgba(30,70,184,.06);}",
      ".ldsp-dr-cand-top{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:13px;font-weight:600;color:var(--ui-ink,#181d26);}",
      ".ldsp-dr-cand-tag{font-size:11px;font-weight:500;color:var(--ui-accent,#1e46b8);flex-shrink:0;}",
      ".ldsp-dr-cand-mean{font-size:12px;color:var(--ui-sub,#546072);line-height:1.45;}",
      ".ldsp-chip{height:28px;padding:0 8px;border:none;border-radius:4px;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;display:inline-flex;align-items:center;gap:5px;cursor:pointer;transition:background .12s,color .12s;}",
      ".ldsp-chip:hover{background:var(--ui-hover,rgba(20,25,35,.05));color:var(--ui-ink,#181d26);}",
      ".ldsp-chip.active{background:transparent;color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-chip.tag{height:22px;padding:0 7px;border-color:transparent;border-radius:4px;background:var(--ui-wash,#eff1f5);color:var(--ui-sub,#546072);cursor:default;font-weight:500;}",
      ".ldsp-chip.amber{border-color:transparent;background:rgba(245,158,11,.14);color:var(--ui-amber,#b45309);font-weight:500;cursor:default;}",

      ".ldsp-sent{font-size:clamp(28px,3.6vw,42px);font-weight:500;line-height:1.55;color:var(--ui-ink,#181d26);letter-spacing:-0.015em;max-width:840px;word-break:break-word;}",
      ".ldsp-zh{font-size:19px;color:var(--ui-sub,#546072);line-height:1.65;max-width:740px;}",

      /* Multi-word Chunk Inline Blank */
      ".ldsp-blank{display:inline-block;min-width:130px;max-width:92%;padding:0 8px 1px;margin:0 4px;border:none;border-bottom:2px solid var(--ui-accent,#1e46b8);background:var(--ui-accent-soft,rgba(30,70,184,.08));border-radius:4px 4px 0 0;color:var(--ui-accent,#1e46b8);font-family:inherit;font-size:inherit;font-weight:600;line-height:1.25;vertical-align:baseline;text-align:center;outline:none;transition:border-color .14s,background .14s;}",
      ".ldsp-blank.ok{border-bottom-color:var(--ui-ok,#15803d);background:rgba(21,128,61,.1);color:var(--ui-ok,#15803d);}",
      ".ldsp-blank.err{border-bottom-color:var(--ui-danger,#c0392b);background:rgba(192,57,43,.1);color:var(--ui-danger,#c0392b);}",

      /* Sense-Group Scramble (重组) */
      ".ldsp-tray{width:100%;max-width:820px;min-height:74px;padding:12px 10px 14px;border-bottom:1.5px solid var(--ui-rule-strong,#cbd2dd);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;transition:border-color .15s;}",
      ".ldsp-tray.ok{border-bottom-color:var(--ui-ok,#15803d);}",
      ".ldsp-tray.err{border-bottom-color:var(--ui-danger,#c0392b);}",
      ".ldsp-tray-ph{font-size:17px;color:var(--ui-dim,#7b8698);}",
      ".ldsp-bank{width:100%;max-width:820px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding-top:6px;}",
      ".ldsp-pill{height:42px;padding:0 16px;border-radius:5px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#fff);color:var(--ui-ink,#181d26);font-size:18px;font-weight:500;display:inline-flex;align-items:center;gap:7px;cursor:pointer;transition:border-color .12s,background .12s,opacity .12s;}",
      ".ldsp-pill:hover:not(:disabled){border-color:var(--ui-accent-bd,rgba(30,70,184,.44));background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);}",
      ".ldsp-pill.used{opacity:.26;cursor:default;pointer-events:none;}",
      ".ldsp-pill.placed{background:var(--ui-accent-soft,rgba(30,70,184,.08));border-color:var(--ui-accent-bd,rgba(30,70,184,.44));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-pill.placed.ok{background:rgba(21,128,61,.1);border-color:var(--ui-ok,#15803d);color:var(--ui-ok,#15803d);}",
      ".ldsp-pill.placed.err{background:rgba(192,57,43,.1);border-color:var(--ui-danger,#c0392b);color:var(--ui-danger,#c0392b);}",
      ".ldsp-pill-k{font-family:'SFMono-Regular',ui-monospace,Menlo,monospace;font-size:11px;color:var(--ui-dim,#7b8698);}",
      ".ldsp-tray.is-shake{animation:ldspShake .26s ease;}",
      ".ldsp-hook-zh{font-size:clamp(15.5px,1.65vw,18px);font-weight:400;line-height:1.65;color:var(--ui-sub,#546072);max-width:680px;letter-spacing:.01em;margin-bottom:6px;transition:color .18s;}",
      ".ldsp-hook-zh.has-hi{color:var(--ui-dim,#7b8698);}",
      ".ldsp-zh-hi{color:var(--ui-ink,#181d26);font-weight:500;border-bottom:1.5px solid rgba(79,125,243,.55);padding-bottom:1px;transition:color .18s;}",
      "body.is-app-dark .ldsp-hook-zh.has-hi{color:rgba(230,233,239,.38);}",
      "body.is-app-dark .ldsp-zh-hi{color:#eef2f7;border-bottom-color:rgba(130,180,246,.7);}",
      ".ldsp-host-word{color:#38bdf8;background:rgba(56,189,248,.14);border-radius:4px;padding:0 4px;margin:0 -2px;transition:background .2s,color .2s;}",
      "body.is-app-dark .ldsp-host-word{color:#7dd3fc;background:rgba(56,189,248,.18);}",
      ".ldsp-node.is-core.is-host-lit .ldsp-node-txt{color:var(--ui-accent,#1e46b8);}",
      "body.is-app-dark .ldsp-node.is-core.is-host-lit .ldsp-node-txt{color:#93c5fd;}",
      ".ldsp-node.is-inspectable{cursor:pointer;}",
      ".ldsp-node.is-inspected .ldsp-node-txt{color:var(--ui-ink,#181d26) !important;border-bottom-color:var(--ui-accent,#1e46b8) !important;}",
      "body.is-app-dark .ldsp-node.is-inspected .ldsp-node-txt{color:#f3f5f8 !important;}",
      ".ldsp-node.kind-noun .ldsp-node-rel::before{content:'';display:inline-block;width:5px;height:5px;border-radius:50%;background:#38bdf8;margin-right:5px;vertical-align:1px;}",
      ".ldsp-node.kind-clause .ldsp-node-rel::before{content:'';display:inline-block;width:5px;height:5px;border-radius:50%;background:#f59e0b;margin-right:5px;vertical-align:1px;}",
      ".ldsp-hook-chip.is-sig-hint{background:var(--ui-accent-soft,rgba(30,70,184,.12));}",
      "body.is-app-dark .ldsp-hook-chip.is-sig-hint{background:rgba(130,180,246,.12);}",
      ".ldsp-sig-word{color:var(--ui-accent,#1e46b8);font-weight:600;border-bottom:1.5px solid var(--ui-accent,#1e46b8);}",
      "body.is-app-dark .ldsp-sig-word{color:#7dd3fc;border-bottom-color:#7dd3fc;}",
      ".ldsp-hint-nudge{font-size:12.5px;color:var(--ui-accent,#1e46b8);margin-top:-4px;letter-spacing:.01em;animation:ldspFadeUp .18s ease;}",
      "body.is-app-dark .ldsp-hint-nudge{color:#93c5fd;}",
      ".ldsp-inspect-card{width:100%;max-width:660px;margin-top:10px;padding:12px 16px;border-radius:8px;background:rgba(128,128,128,.06);text-align:left;display:flex;flex-direction:column;gap:5px;}",
      ".ldsp-inspect-card.is-entering{animation:ldspFadeUp .18s ease;}",
      ".ldsp-node.is-inspectable{cursor:pointer;transition:opacity .15s,color .15s;}",
      ".ldsp-node.is-inspectable:not(.is-inspected):hover .ldsp-node-txt{color:var(--ui-ink,#181d26);text-decoration:underline;text-decoration-style:dotted;text-underline-offset:6px;text-decoration-color:rgba(128,128,128,.45);}",
      "body.is-app-dark .ldsp-node.is-inspectable:not(.is-inspected):hover .ldsp-node-txt{color:#e6ebf2;}",
      ".ldsp-ic-pager{margin-left:auto;flex-shrink:0;display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:var(--ui-dim,#7b8698);}",
      ".ldsp-ic-v.is-pat{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#0284c7;}",
      "body.is-app-dark .ldsp-ic-v.is-pat{color:#7dd3fc;}",
      ".ldsp-ic-v.is-tip{color:#b45309;}",
      "body.is-app-dark .ldsp-ic-v.is-tip{color:#fbbf24;}",
      ".ldsp-ic-src-tag{margin-left:auto;font-size:11px;color:var(--ui-dim,#7b8698);letter-spacing:.02em;}",
      ".ldsp-ic-nav{border:none;background:transparent;color:inherit;cursor:pointer;padding:1px 5px;border-radius:4px;font-size:13px;line-height:1;transition:background .12s,color .12s;}",
      ".ldsp-ic-nav:hover{background:rgba(128,128,128,.16);color:var(--ui-ink,#181d26);}",
      "body.is-app-dark .ldsp-ic-nav:hover{background:rgba(255,255,255,.10);color:#f3f5f8;}",
      "body.is-app-dark .ldsp-inspect-card{background:rgba(255,255,255,.04);}",
      ".ldsp-ic-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px;}",
      ".ldsp-ic-chunk{font-weight:600;color:var(--ui-ink,#181d26);}",
      "body.is-app-dark .ldsp-ic-chunk{color:#f3f5f8;}",
      ".ldsp-ic-arrow{color:var(--ui-dim,#7b8698);font-size:12px;}",
      ".ldsp-ic-host{font-size:12px;font-weight:500;color:#38bdf8;}",
      ".ldsp-ic-host.is-clause{color:#f59e0b;}",
      ".ldsp-ic-why{font-size:13px;color:var(--ui-sub,#546072);line-height:1.55;}",
      ".ldsp-ic-rows{display:flex;flex-direction:column;gap:4px;margin-top:2px;}",
      ".ldsp-ic-row{display:flex;align-items:baseline;gap:8px;font-size:13px;line-height:1.55;}",
      ".ldsp-ic-k{flex:none;font-size:11px;font-weight:600;color:var(--ui-dim,#7b8698);letter-spacing:.03em;min-width:26px;}",
      ".ldsp-ic-v{color:var(--ui-sub,#546072);}",
      "body.is-app-dark .ldsp-ic-v{color:#d0d6e0;}",
      "body.is-app-dark .ldsp-ic-why{color:#c5ccd8;}",
      ".ldsp-ic-move{font-size:11.5px;color:var(--ui-dim,#7b8698);}",
      ".ldsp-ic-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:6px;padding-top:8px;border-top:1px solid rgba(128,128,128,.12);}",
      ".ldsp-ic-act{border:none;background:rgba(128,128,128,.10);color:var(--ui-sub,#546072);font-size:12px;font-weight:500;padding:4px 10px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:background .15s,color .15s;}",
      "body.is-app-dark .ldsp-ic-act{background:rgba(255,255,255,.07);color:#c5ccd8;}",
      ".ldsp-ic-act:hover,.ldsp-ic-act.active{background:rgba(56,189,248,.16);color:#0284c7;}",
      "body.is-app-dark .ldsp-ic-act:hover,body.is-app-dark .ldsp-ic-act.active{background:rgba(56,189,248,.18);color:#7dd3fc;}",
      ".ldsp-ic-swap-box{margin-top:6px;padding:9px 12px;border-radius:6px;background:rgba(245,158,11,.08);font-size:13.5px;line-height:1.6;color:var(--ui-ink,#181d26);animation:ldspFadeUp .18s ease;}",
      "body.is-app-dark .ldsp-ic-swap-box{background:rgba(245,158,11,.12);color:#f3f5f8;}",
      ".ldsp-ic-swap-tag{display:block;font-size:11px;font-weight:600;color:#d97706;margin-bottom:3px;letter-spacing:.02em;}",
      "body.is-app-dark .ldsp-ic-swap-tag{color:#fbbf24;}",
      ".ldsp-ic-swap-hi{color:#d97706;font-weight:600;border-bottom:1.5px solid rgba(245,158,11,.55);padding-bottom:1px;}",
      "body.is-app-dark .ldsp-ic-swap-hi{color:#fcd34d;}",
      ".ldsp-blind-cue{font-size:13.5px;color:var(--ui-dim,#7b8698);margin-bottom:18px;letter-spacing:.02em;}",
      ".ldsp-btn.active{border-color:rgba(56,189,248,.45);color:#0284c7;background:rgba(56,189,248,.10);}",
      "body.is-app-dark .ldsp-btn.active{border-color:rgba(56,189,248,.45);color:#7dd3fc;background:rgba(56,189,248,.14);}",
      ".ldsp-folio{width:100%;max-width:860px;min-height:92px;padding:18px 8px 14px;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:14px 14px;}",
      ".ldsp-folio-core-wait{min-width:220px;padding:6px 18px 10px;border-bottom:1.5px solid var(--ui-accent,#1e46b8);text-align:center;font-size:13px;font-weight:500;color:var(--ui-accent,#1e46b8);letter-spacing:.04em;transition:border-color .18s,color .18s;}",
      ".ldsp-folio-core-wait.is-warn{border-bottom-color:var(--ui-danger,#c0392b);color:var(--ui-danger,#c0392b);}",
      ".ldsp-node{display:inline-flex;flex-direction:column;align-items:center;gap:6px;position:relative;vertical-align:top;}",
      ".ldsp-node-txt{font-size:clamp(22px,2.75vw,28px);line-height:1.35;letter-spacing:-0.012em;padding:2px 2px 5px;border:none;background:transparent;font-family:inherit;transition:color .18s,border-color .18s,text-shadow .24s;}",
      ".ldsp-node.is-core .ldsp-node-txt{font-size:clamp(24px,3vw,31px);font-weight:600;color:var(--ui-ink,#181d26);border-bottom:2px solid var(--ui-accent,#1e46b8);cursor:default;}",
      ".ldsp-node.is-core.ok .ldsp-node-txt{border-bottom-color:var(--ui-ok,#15803d);}",
      ".ldsp-node.is-core.is-pulse .ldsp-node-txt{color:var(--ui-accent,#1e46b8);text-shadow:0 0 18px rgba(79,125,243,.32);}",
      ".ldsp-node.is-detail .ldsp-node-txt{font-weight:400;color:var(--ui-sub,#546072);border-bottom:1.5px solid transparent;cursor:pointer;}",
      ".ldsp-node.is-detail .ldsp-node-txt:hover{color:var(--ui-ink,#181d26);border-bottom-color:var(--ui-rule-strong,#cbd2dd);}",
      ".ldsp-node.is-detail.ok .ldsp-node-txt{color:var(--ui-sub,#546072);cursor:default;}",
      ".ldsp-node.is-detail.err .ldsp-node-txt{color:var(--ui-danger,#c0392b);border-bottom-color:var(--ui-danger,#c0392b);}",
      ".ldsp-node-rel{font-size:11px;font-weight:500;color:var(--ui-dim,#7b8698);letter-spacing:.02em;line-height:1;opacity:.88;white-space:nowrap;animation:ldspFadeUp .2s ease;}",
      ".ldsp-node.is-core .ldsp-node-rel{color:var(--ui-accent,#1e46b8);opacity:.9;}",
      ".ldsp-node.is-core.ok .ldsp-node-rel{color:var(--ui-ok,#15803d);}",
      "@keyframes ldspFadeUp{from{opacity:0;transform:translateY(-3px)}to{opacity:.88;transform:translateY(0)}}",
      ".ldsp-hook-anchor{min-width:84px;height:44px;padding:4px 10px 5px;border:none;border-bottom:1.5px solid var(--ui-rule-strong,#cbd2dd);background:transparent;color:var(--ui-dim,#7b8698);font-size:12.5px;font-weight:500;font-family:inherit;display:inline-flex;align-items:flex-end;justify-content:center;cursor:pointer;transition:border-color .15s,color .15s,min-width .15s;}",
      ".ldsp-hook-anchor:hover{border-bottom-color:var(--ui-ink,#181d26);color:var(--ui-ink,#181d26);}",
      ".ldsp-hook-anchor.is-target{min-width:104px;border-bottom:2px solid var(--ui-accent,#1e46b8);color:var(--ui-accent,#1e46b8);}",
      ".ldsp-hook-bank{width:100%;max-width:820px;display:flex;flex-wrap:wrap;justify-content:center;gap:10px 12px;padding-top:16px;margin-top:4px;}",
      ".ldsp-hook-chip{min-height:40px;padding:8px 18px;border-radius:6px;border:1px solid transparent;background:rgba(128,128,128,.085);color:var(--ui-ink,#181d26);font-size:16.5px;font-weight:450;font-family:inherit;display:inline-flex;align-items:center;cursor:pointer;transition:background .14s,color .14s,opacity .14s,transform .14s;}",
      ".ldsp-hook-chip:hover:not(.used){background:var(--ui-accent-soft,rgba(30,70,184,.13));color:var(--ui-accent,#1e46b8);transform:translateY(-1px);}",
      ".ldsp-hook-chip.used{opacity:.18;pointer-events:none;cursor:default;}",
      ".ldsp-hook-chip.is-wrong{background:rgba(192,57,43,.14);color:var(--ui-danger,#c0392b);animation:ldspShake .24s ease;}",
      "body.is-app-dark .ldsp-hook-chip{background:rgba(255,255,255,.055);color:#e6e9ef;}",
      "body.is-app-dark .ldsp-hook-chip:hover:not(.used){background:rgba(130,180,246,.14);color:#82b4f6;}",
      "body.is-app-dark .ldsp-node.is-core .ldsp-node-txt{color:#f3f5f8;}",
      "body.is-app-dark .ldsp-node.is-detail .ldsp-node-txt{color:#a8b0be;}",
      "body.is-app-dark .ldsp-node.is-detail .ldsp-node-txt:hover{color:#e6e9ef;}",
      ".ldsp-skel-tip{font-size:13px;color:var(--ui-dim,#7b8698);max-width:680px;line-height:1.6;margin-top:4px;}",
      ".ldsp-txt-link{border:none;background:transparent;color:var(--ui-accent,#1e46b8);font-size:12px;font-weight:500;cursor:pointer;padding:0 2px;font-family:inherit;}",
      ".ldsp-txt-link:hover{text-decoration:underline;}",

      /* Translation borderless textarea & diff */
      ".ldsp-ta{width:100%;max-width:680px;padding:0 2px 3px;border:none;border-bottom:1.5px solid var(--ui-rule-strong,#cbd2dd);background:transparent;font-family:inherit;font-size:24px;font-weight:500;line-height:1.35;text-align:left;color:var(--ui-ink,#181d26);outline:none;caret-color:var(--ui-accent,#1e46b8);white-space:pre-wrap;word-break:break-word;cursor:text;}",
      ".ldsp-ta:empty::before{content:attr(data-ph);color:var(--ui-dim,#7b8698);opacity:.55;font-weight:400;pointer-events:none;}",
      ".ldsp-ta:focus{border-bottom-color:var(--ui-accent,#1e46b8);}",
      ".ldsp-reveal{width:100%;max-width:760px;padding-top:16px;border-top:1px solid var(--ui-rule,#e4e8ee);display:flex;flex-direction:column;align-items:center;gap:10px;}",
      ".ldsp-diff{font-size:22px;line-height:1.7;max-width:760px;}",
      ".ldsp-diff-ok{color:var(--ui-ok,#15803d);font-weight:600;}",
      ".ldsp-diff-miss{color:var(--ui-danger,#c0392b);text-decoration:underline wavy var(--ui-danger,#c0392b);text-underline-offset:4px;}",
      ".ldsp-diff-extra{color:var(--ui-danger,#c0392b);text-decoration:line-through;opacity:.72;margin:0 2px;font-size:.92em;}",
      ".ldsp-diff-typo{color:#b45309;background:rgba(245,158,11,.13);border-bottom:1.5px dashed #d97706;border-radius:3px;padding:0 3px;margin:0 1px;}",
      ".ldsp-diff-typo s{opacity:.65;margin-right:2px;font-size:.88em;}",
      ".ldsp-weak-chips{display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px 8px 18px;}",
      ".ldsp-weak-chip{border:1px solid var(--ui-border,rgba(128,128,128,.22));background:transparent;color:var(--ui-sub,#546072);border-radius:999px;padding:2px 7px;font-size:11px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:all .12s;}",
      ".ldsp-weak-chip:hover,.ldsp-weak-chip.active{border-color:#e11d48;color:#e11d48;background:rgba(225,29,72,.08);}",
      ".ldsp-weak-chip .wcnt{font-weight:700;font-size:10px;opacity:.85;}",
      ".ldsp-seg{display:inline-flex;align-items:center;height:38px;background:transparent;border:none;padding:0;gap:2px;}",
      ".ldsp-seg-btn{height:38px;padding:0 8px;border:none;border-bottom:2px solid transparent;border-radius:0;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;cursor:pointer;transition:color .12s,border-color .12s;}",
      ".ldsp-seg-btn:hover{color:var(--ui-ink,#181d26);}",
      ".ldsp-seg-btn.active{background:transparent;color:var(--ui-accent,#1e46b8);font-weight:600;border-bottom-color:var(--ui-accent,#1e46b8);box-shadow:none;}",
      ".ldsp-hidden-inp{position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;}",
      ".ldsp-wl-wrap{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:18px 13px;max-width:860px;padding:8px 0;cursor:text;}",
      ".ldsp-wl-wrap.is-inline{display:inline;padding:0;margin:0;max-width:none;}",
      ".ldsp-wl-wrap.is-inline .ldsp-wl-slot{display:inline-block;font-size:inherit;font-weight:inherit;line-height:1.15;min-height:auto;padding:0 2px 1px;margin:0 2px;border-radius:0;border-bottom:2px solid var(--ui-rule-strong,#cbd2dd);background:transparent;vertical-align:baseline;text-align:left;}",
      ".ldsp-wl-wrap.is-inline .ldsp-wl-slot.active{background:transparent;border-bottom:2.5px solid var(--ui-accent,#1e46b8);}",
      ".ldsp-wl-wrap.is-inline .ldsp-wl-slot.done{background:transparent;border-bottom-color:transparent;padding:0;margin:0;}",
      ".ldsp-wl-wrap.is-inline .ldsp-wl-slot.err{background:rgba(192,57,43,.07);border-bottom-color:var(--ui-danger,#c0392b);border-radius:3px 3px 0 0;}",
      ".ldsp-wl-slot{display:inline-flex;align-items:baseline;justify-content:flex-start;border-bottom:2px solid var(--ui-rule-strong,#cbd2dd);padding:0 3px 2px;font-family:inherit;font-size:clamp(24px,3vw,32px);font-weight:600;line-height:1.2;min-height:1.25em;transition:border-color .12s,background .12s;border-radius:4px 4px 0 0;cursor:text;white-space:pre;}",
      ".ldsp-wl-slot.active{border-bottom-color:var(--ui-accent,#1e46b8);background:var(--ui-accent-soft,rgba(30,70,184,.065));}",
      ".ldsp-wl-slot.done{border-bottom-color:transparent;color:var(--ui-ok,#15803d);cursor:default;padding:0 2px 2px;}",
      ".ldsp-wl-slot.err{border-bottom-color:var(--ui-danger,#c0392b);background:rgba(192,57,43,.08);animation:ldspShake .26s ease;}",
      "@keyframes ldspShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}",
      ".ldsp-ch-ok{color:var(--ui-ink,#181d26);}",
      ".ldsp-ch-bad{color:var(--ui-danger,#c0392b);}",
      ".ldsp-ch-ghost{color:var(--ui-dim,#7b8698);opacity:.42;font-weight:500;}",
      ".ldsp-caret{display:inline-block;width:2px;height:0.95em;background:var(--ui-accent,#1e46b8);vertical-align:-0.1em;margin:0 0.5px;animation:ldspBlink 1s steps(1) infinite;}",
      "@keyframes ldspBlink{0%,50%{opacity:1}50.01%,100%{opacity:0}}",
      ".ldsp-wl-punct{font-size:clamp(24px,3vw,32px);color:var(--ui-dim,#7b8698);margin-left:-6px;margin-right:2px;}",
      ".ldsp-fix-bar{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;}",

      ".ldsp-fb{font-size:13px;font-weight:500;min-height:24px;display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;}",
      ".ldsp-fb.ok{color:var(--ui-ok,#15803d);}",
      ".ldsp-fb.err{color:var(--ui-danger,#c0392b);}",

      /* Docked Full-Width Bottom Bar */
      ".ldsp-bot{height:52px;flex-shrink:0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 16px;background:var(--ui-subtle,#fafbfc);border-top:1px solid var(--ui-rule,#e4e8ee);gap:10px;}",
      ".ldsp-bot-grp{display:flex;align-items:center;gap:6px;}",
      ".ldsp-bot-grp.left{justify-self:start;}",
      ".ldsp-bot-grp.center{justify-self:center;}",
      ".ldsp-bot-grp.right{justify-self:end;}",
      ".ldsp-ibtn{width:28px;height:28px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--ui-sub,#546072);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .12s,color .12s,border-color .12s;}",
      ".ldsp-ibtn:hover{background:var(--ui-hover,rgba(20,25,35,.04));color:var(--ui-ink,#181d26);}",
      ".ldsp-ibtn.active{background:var(--ui-accent-soft,rgba(30,70,184,.08));color:var(--ui-accent,#1e46b8);}",
      ".ldsp-ibtn.amber{background:rgba(245,158,11,.14);color:var(--ui-amber,#b45309);}",
      ".ldsp-btn{height:32px;padding:0 13px;border-radius:5px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#fff);color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;transition:background .12s,border-color .12s,color .12s;}",
      ".ldsp-btn:hover{background:var(--ui-hover,rgba(20,25,35,.04));border-color:var(--ui-rule-strong,#cbd2dd);color:var(--ui-ink,#181d26);}",
      ".ldsp-btn.primary{background:var(--ui-accent,#1e46b8) !important;border-color:var(--ui-accent,#1e46b8) !important;color:var(--ui-accent-ink,#fff) !important;font-weight:600;}",
      ".ldsp-modal.wide{width:min(620px,100%);}",
      ".ldsp-mtabs{display:flex;gap:4px;padding:0 16px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);background:var(--ui-subtle,#fafbfc);}",
      ".ldsp-mtab{padding:9px 12px;border:none;border-bottom:2px solid transparent;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;cursor:pointer;font-family:inherit;}",
      ".ldsp-mtab.active{color:var(--ui-accent,#1e46b8);border-bottom-color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".ldsp-imp-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}",
      ".ldsp-imp-cnt{font-size:12px;font-weight:600;color:var(--ui-accent,#1e46b8);}",
      ".ldsp-imp-hint{font-size:11.5px;color:var(--ui-dim,#7b8698);line-height:1.5;}",
      ".ldsp-ls-list{max-height:210px;overflow-y:auto;border:1px solid var(--ui-rule,#e4e8ee);border-radius:6px;background:var(--ui-subtle,#fafbfc);padding:4px;}",
      ".ldsp-ls-row{display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-radius:4px;cursor:pointer;font-size:12px;line-height:1.45;}",
      ".ldsp-ls-row:hover{background:var(--ui-hover,rgba(20,25,35,.04));}",
      ".ldsp-ls-row input{width:auto;margin-top:3px;flex-shrink:0;}",
      ".ldsp-ls-en{color:var(--ui-ink,#181d26);font-weight:500;}",
      ".ldsp-ls-zh{color:var(--ui-dim,#7b8698);font-size:11.5px;margin-top:1px;}",
      ".ldsp-btn.primary:hover{opacity:.92;}",
      ".ldsp-btn.amber{background:rgba(245,158,11,.14);border-color:transparent;color:var(--ui-amber,#b45309);font-weight:600;height:28px;padding:0 11px;font-size:12.5px;}",
      ".ldsp-btn.amber:hover{border-color:var(--ui-amber,#b45309);}",
      ".ldsp-btn.ok{background:rgba(21,128,61,.1);border-color:transparent;color:var(--ui-ok,#15803d);font-weight:600;}",
      ".ldsp-btn.danger{color:var(--ui-danger,#c0392b);}",
      ".ldsp-kbd{font-family:'SFMono-Regular',ui-monospace,Menlo,monospace;font-size:11px;color:var(--ui-dim,#7b8698);opacity:.85;}",

      /* Right Collapsible Drawer */
      ".ldsp-dr{width:var(--sys-side-w,316px);flex-shrink:0;background:var(--ui-subtle,#fafbfc);border-left:1px solid var(--ui-rule,#e4e8ee);display:flex;flex-direction:column;min-height:0;transition:width .18s ease,opacity .14s ease;}",
      ".ldsp-dr.collapsed{width:0;overflow:hidden;border-left-color:transparent;opacity:0;}",
      ".ldsp-dr-head{height:38px;padding:0 10px 0 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);flex-shrink:0;}",
      ".ldsp-dr-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:14px;}",
      ".ldsp-dr-sec{font-size:12px;font-weight:600;color:var(--ui-dim,#7b8698);margin-bottom:6px;}",
      ".ldsp-dr-card{padding:9px 11px;border-radius:6px;background:var(--ui-sheet,#fff);border:1px solid var(--ui-rule-soft,#eef1f5);font-size:13px;display:flex;flex-direction:column;gap:3px;}",
      ".ldsp-dr-card.clickable{cursor:pointer;transition:border-color .12s;}",
      ".ldsp-dr-card.clickable:hover{border-color:var(--ui-accent-bd,rgba(30,70,184,.44));}",
      ".ldsp-dr-main{font-weight:600;color:var(--ui-ink,#181d26);display:flex;align-items:center;justify-content:space-between;gap:6px;}",
      ".ldsp-dr-sub{font-size:12px;color:var(--ui-sub,#546072);line-height:1.5;}",

      /* In-Page Modal */
      ".ldsp-modal-mask{position:absolute;inset:0;background:rgba(15,18,25,.38);display:flex;align-items:center;justify-content:center;z-index:40;}",
      ".ldsp-modal{width:min(440px,92%);background:var(--ui-sheet,#fff);border:1px solid var(--ui-rule,#e4e8ee);border-radius:8px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,.18);}",
      ".ldsp-modal-head{height:40px;padding:0 12px 0 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--ui-rule,#e4e8ee);font-weight:600;font-size:13px;}",
      ".ldsp-modal-body{padding:14px;display:flex;flex-direction:column;gap:10px;}",
      ".ldsp-field{width:100%;padding:8px 10px;border:1px solid var(--ui-rule,#e4e8ee);border-radius:5px;background:var(--ui-subtle,#fafbfc);color:var(--ui-ink,#181d26);font-family:inherit;font-size:13px;outline:none;}",
      ".ldsp-field:focus{border-color:var(--ui-accent,#1e46b8);}",
      ".ldsp-modal-foot{padding:10px 14px;border-top:1px solid var(--ui-rule-soft,#eef1f5);display:flex;justify-content:flex-end;gap:8px;}",

      "@media(max-width:760px){.ldsp-sb{position:absolute;left:0;top:0;bottom:0;z-index:20;box-shadow:4px 0 20px rgba(0,0,0,.1);}.ldsp-dr{position:absolute;right:0;top:0;bottom:0;z-index:20;box-shadow:-4px 0 20px rgba(0,0,0,.1);}.ldsp-scroll{padding:24px 18px 28px;}.ldsp-kbd{display:none;}}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "ldsp-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function loadCustomSets() {
    try {
      var raw = localStorage.getItem(LS_CUSTOM);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) { return []; }
  }

  function saveCustomSets(list) {
    try { localStorage.setItem(LS_CUSTOM, JSON.stringify(list || [])); } catch (_) {}
  }

  function getPracticeCfg() {
    var cfg = { accent: "us", rate: 1.0 };
    try {
      var ac = localStorage.getItem(LS_ACCENT);
      if (ac === "uk" || ac === "en-GB") cfg.accent = "uk";
      var raw = localStorage.getItem(LS_PRACTICE_CFG);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.accent) cfg.accent = p.accent === "uk" ? "uk" : "us";
        if (p && typeof p.rate === "number" && p.rate >= 0.5 && p.rate <= 2.0) cfg.rate = p.rate;
      }
    } catch (_) {}
    return cfg;
  }

  function bridge() { return root.__LD_SENT_BRIDGE__ || null; }
  function toast(msg) { var b = bridge(); if (b && typeof b.toast === "function") b.toast(msg); }

  // === Audio Engine (Web Speech + Local Voice + 650ms Youdao Fallback) ===
  var _fbTimer = null;
  var _speakGen = 0;
  function stopAudio() {
    _speakGen++;
    if (_loopTimer) { clearTimeout(_loopTimer); _loopTimer = null; }
    if (_fbTimer) { clearTimeout(_fbTimer); _fbTimer = null; }
    state.loopOn = false;
    try { if ("speechSynthesis" in root) root.speechSynthesis.cancel(); } catch (_) {}
    if (_activeAudio) {
      try { _activeAudio.onended = null; _activeAudio.pause(); _activeAudio.currentTime = 0; } catch (_) {}
      _activeAudio = null;
    }
  }

  function pickBestVoice(lang) {
    try {
      var vs = root.speechSynthesis.getVoices() || [];
      var target = lang.toLowerCase();
      var localMatch = null, anyMatch = null, localEn = null;
      for (var i = 0; i < vs.length; i++) {
        var v = vs[i];
        var vl = (v.lang || "").toLowerCase();
        if (vl === target || vl.indexOf(target) === 0) {
          if (v.localService && !localMatch) localMatch = v;
          if (!anyMatch) anyMatch = v;
        } else if (vl.indexOf("en") === 0 && v.localService && !localEn) {
          localEn = v;
        }
      }
      return localMatch || anyMatch || localEn || null;
    } catch (_) { return null; }
  }

  function _scheduleNextLoop(text, gen, delayMs) {
    if (_loopTimer) { clearTimeout(_loopTimer); _loopTimer = null; }
    if (!state.loopOn || gen !== _speakGen) return;
    _loopTimer = setTimeout(function () {
      if (!state.loopOn || gen !== _speakGen) return;
      speakText(text, true);
    }, delayMs);
  }

  function _killActiveAudioOnly() {
    if (_activeAudio) {
      try { _activeAudio.pause(); _activeAudio.currentTime = 0; _activeAudio.onended = null; _activeAudio.onerror = null; _activeAudio.src = ""; } catch (_) {}
      _activeAudio = null;
    }
  }

  function speakText(text, keepLoop) {
    if (!text) return;
    if (!keepLoop) {
      if (_loopTimer) { clearTimeout(_loopTimer); _loopTimer = null; }
      state.loopOn = false;
    }
    if (_fbTimer) { clearTimeout(_fbTimer); _fbTimer = null; }
    var gen = ++_speakGen;
    _killActiveAudioOnly();
    try { if ("speechSynthesis" in root) root.speechSynthesis.cancel(); } catch (_) {}
    var cfg = getPracticeCfg();
    var lang = cfg.accent === "uk" ? "en-GB" : "en-US";
    var started = false;
    var finished = false;
    var onDone = function () {
      if (finished || gen !== _speakGen) return;
      finished = true;
      if (keepLoop && state.loopOn) _scheduleNextLoop(text, gen, 550);
    };

    try {
      if ("speechSynthesis" in root) {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = cfg.rate;
        var v = pickBestVoice(lang);
        if (v) u.voice = v;
        u.onstart = function () {
          if (gen !== _speakGen) { try { root.speechSynthesis.cancel(); } catch (_) {} return; }
          started = true;
          if (_fbTimer) { clearTimeout(_fbTimer); _fbTimer = null; }
          _killActiveAudioOnly();
        };
        u.onend = onDone;
        u.onerror = onDone;
        root._ldSentUtter = u;
        setTimeout(function () {
          if (gen !== _speakGen) return;
          try {
            if (root.speechSynthesis.paused) root.speechSynthesis.resume();
            root.speechSynthesis.speak(u);
          } catch (_) {}
        }, 50);
      }
    } catch (_) {}

    _fbTimer = setTimeout(function () {
      if (gen !== _speakGen || started) return;
      try { if ("speechSynthesis" in root) root.speechSynthesis.cancel(); } catch (_) {}
      _killActiveAudioOnly();
      try {
        var type = cfg.accent === "uk" ? 1 : 2;
        var a = new Audio("https://dict.youdao.com/dictvoice?audio=" + encodeURIComponent(text) + "&type=" + type);
        a.playbackRate = cfg.rate;
        a.onended = onDone;
        a.onerror = onDone;
        _activeAudio = a;
        a.play().catch(function () { onDone(); });
      } catch (_) { onDone(); }
    }, 650);

    // Safety net: if neither onend nor onended fires (e.g. muted/blocked iframe), keep loop alive gently
    if (keepLoop && state.loopOn) {
      var safetyMs = Math.max(4000, Math.min(11000, text.length * 95));
      _scheduleNextLoop(text, gen, safetyMs);
    }
  }

  function toggleLoop(text) {
    if (state.loopOn) { stopAudio(); renderBotBar(); return; }
    if (!text) return;
    state.loopOn = true;
    renderBotBar();
    speakText(text, true);
  }

  // === Linguistic Engines: 1) Multi-Word Chunk Extractor (Phrases + Prepositions + Collocations) ===
  function escapeRe(s) {
    return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var CHUNK_STOPWORDS = {
    the:1,a:1,an:1,and:1,or:1,but:1,if:1,then:1,else:1,when:1,while:1,where:1,
    of:1,to:1,in:1,on:1,at:1,by:1,for:1,with:1,from:1,into:1,onto:1,about:1,as:1,
    is:1,am:1,are:1,was:1,were:1,be:1,been:1,being:1,have:1,has:1,had:1,do:1,does:1,did:1,
    will:1,would:1,shall:1,should:1,can:1,could:1,may:1,might:1,must:1,
    this:1,that:1,these:1,those:1,it:1,its:1,they:1,them:1,their:1,we:1,our:1,you:1,your:1,he:1,she:1,his:1,her:1,
    not:1,no:1,nor:1,so:1,very:1,more:1,most:1,just:1,also:1,only:1,even:1,still:1,already:1,
    which:1,who:1,whom:1,whose:1,what:1,how:1,why:1,there:1,here:1
  };

  function _cleanSpanText(s) {
    return String(s || "").replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, "").replace(/\s+/g, " ").trim();
  }

  function _findExactSpanInText(text, phrase) {
    var raw = _cleanSpanText(phrase);
    if (!raw) return null;
    var re = new RegExp("\\b" + escapeRe(raw) + "\\b", "i");
    var m = text.match(re);
    if (m) return { text: m[0], start: m.index, end: m.index + m[0].length };
    var idx = text.toLowerCase().indexOf(raw.toLowerCase());
    if (idx !== -1) return { text: text.slice(idx, idx + raw.length), start: idx, end: idx + raw.length };
    return null;
  }

  function extractChunkCandidates(en, opts) {
    var o = opts || {};
    var text = String(en || "").trim();
    var chunks = Array.isArray(o.grammarCards) ? o.grammarCards : [];
    var zhAlign = o.zhAlign || null;
    var artObj = o.artObj || null;
    var sentObj = o.sentObj || null;
    var customTarget = String(o.customTarget || "").trim();
    var yellowWord = String(o.yellowWord || "").trim();
    var yStem = yellowWord ? yellowWord.toLowerCase().slice(0, Math.min(4, yellowWord.length)) : "";

    var rawList = [];
    function pushCand(spanText, tag, mean, src, prio, start, end) {
      var clean = _cleanSpanText(spanText);
      if (!clean) return;
      var loc = (typeof start === "number" && start >= 0 && typeof end === "number" && end > start)
        ? { text: clean, start: start, end: end }
        : _findExactSpanInText(text, clean);
      if (!loc) return;
      var finalSpan = _cleanSpanText(loc.text);
      if (!finalSpan) return;
      var wc = finalSpan.split(/\s+/).filter(Boolean).length;
      if (wc > 6) return;
      var boosted = prio;
      if (yStem && finalSpan.toLowerCase().indexOf(yStem) !== -1 && wc >= 2) {
        boosted += 65;
      }
      rawList.push({
        text: finalSpan,
        tag: String(tag || "搭配"),
        mean: String(mean || "").trim(),
        src: String(src || ""),
        prio: boosted,
        start: loc.start,
        end: loc.end,
        wc: wc
      });
    }

    // Tier 0: Explicit user-specified target
    if (customTarget) {
      pushCand(customTarget, "指定", "", "custom", 1000);
    }

    // Tier 1: 精读 AI zhAlign trap phrases (highest-value exam traps)
    if (zhAlign && Array.isArray(zhAlign.chunks)) {
      for (var zi = 0; zi < zhAlign.chunks.length; zi++) {
        var zc = zhAlign.chunks[zi];
        if (zc && zc.trap && zc.trap.phrase) {
          var tMean = String(zc.trap.why || zc.trap.note || zc.trap.mean || zc.zh || "").trim();
          pushCand(zc.trap.phrase, "易错", tMean, "ai_trap", 520);
        }
      }
    }

    // Tier 2: Full 6-layer host inventory (本篇 AI idioms/vocab/grammarCards + 跨篇 AI 历史 + 58k 词素语块 + 25k 主词库 rec[9]/rec[10][1] + 词典分片)
    var b = bridge();
    var hostMultiCount = 0;
    if (b && typeof b.matchCollocsAll === "function") {
      try {
        var hits = b.matchCollocsAll(text, { artObj: artObj, sentObj: sentObj }) || [];
        for (var hi = 0; hi < hits.length; hi++) {
          var h = hits[hi];
          if (!h || !h.span) continue;
          var hwc = h.span.split(/\s+/).filter(Boolean).length;
          if (hwc >= 2 && hwc <= 5) {
            hostMultiCount++;
            var hTag = h.tag || h.srcLabel || "搭配";
            pushCand(h.span, hTag, h.mean || "", h.src || "host", typeof h.prio === "number" ? h.prio : 160, h.start, h.end);
          }
        }
      } catch (_) {}
    } else if (b && typeof b.matchCollocs === "function") {
      try {
        var hit1 = b.matchCollocs(text, { artObj: artObj, sentObj: sentObj });
        if (typeof hit1 === "string" && hit1.split(/\s+/).length >= 2) {
          hostMultiCount++;
          pushCand(hit1, "搭配", "", "host", 200);
        }
      } catch (_) {}
    }

    // Tier 3: Sentence grammarCards (covers standalone / non-curSent cards cleanly)
    for (var gi = 0; gi < chunks.length; gi++) {
      var g = chunks[gi];
      var gRaw = (g && (g.phrase || g.title || g.name || g.label)) || "";
      gRaw = String(gRaw).replace(/\s*\+\s*.*$/, "").trim();
      var gWords = gRaw.split(/\s+/).filter(Boolean);
      var gMean = String((g && (g.desc || g.note || g.explain || g.mean)) || "").trim();
      if (gWords.length >= 2 && gWords.length <= 5) {
        var gm = _findExactSpanInText(text, gRaw);
        if (gm) {
          hostMultiCount++;
          pushCand(gm.text, "要点", gMean, "grammar", 370, gm.start, gm.end);
        } else {
          // Template frame like "aim to do" -> keep intact frame only as low-prio fallback (never swallow next verb)
          var tail = gWords[gWords.length - 1].toLowerCase();
          if ((tail === "do" || tail === "doing" || tail === "sth" || tail === "sb") && gWords.length >= 3) {
            var stem = gWords.slice(0, -1).join("\\s+");
            var m2 = text.match(new RegExp("\\b" + stem.replace(/(\w+)/, "$1(?:s|es|ed|ing)?") + "\\b", "i"));
            if (m2) pushCand(m2[0], "框架", gMean, "frame", 95, m2.index, m2.index + m2[0].length);
          }
        }
      }
    }

    // Tier 4: 精读 AI zhAlign natural sense-groups (2-5 words, boundary-safe fallback)
    if (zhAlign && Array.isArray(zhAlign.chunks)) {
      for (var zj = 0; zj < zhAlign.chunks.length; zj++) {
        var zc2 = zhAlign.chunks[zj];
        if (!zc2 || !zc2.en) continue;
        var zClean = _cleanSpanText(zc2.en);
        var zwc = zClean ? zClean.split(/\s+/).filter(Boolean).length : 0;
        if (zwc >= 2 && zwc <= 5) {
          pushCand(zClean, "意群", String(zc2.zh || "").trim(), "ai_chunk", 135);
        }
      }
    }

    // Tier 5: Conservative built-in regex patterns ONLY when inventory & AI yielded 0 multi-word hits
    if (hostMultiCount === 0 && rawList.length === 0) {
      for (var pi = 0; pi < CHUNK_PATTERNS.length; pi++) {
        var pm = text.match(CHUNK_PATTERNS[pi].re);
        if (pm && pm[0].split(/\s+/).length >= 2) {
          pushCand(pm[0], CHUNK_PATTERNS[pi].tag, "", "regex", 90, pm.index, pm.index + pm[0].length);
        }
      }
    }

    // Deduplicate by normalized lowercase text (keep highest prio & merge meaning)
    rawList.sort(function (a, b2) { return (b2.prio - a.prio) || (b2.wc - a.wc); });
    var dedup = [];
    var seenNorm = Object.create(null);
    for (var ri = 0; ri < rawList.length; ri++) {
      var c0 = rawList[ri];
      var nk = c0.text.toLowerCase().replace(/\s+/g, " ");
      if (seenNorm[nk]) {
        if (!seenNorm[nk].mean && c0.mean) seenNorm[nk].mean = c0.mean;
        continue;
      }
      seenNorm[nk] = c0;
      dedup.push(c0);
      if (dedup.length >= 8) break;
    }

    // Tier 6: Safe single-word fallback (abolish blind position-slicing of unrelated word pairs!)
    if (!dedup.length) {
      var toks = text.match(/[A-Za-z][A-Za-z'-]{1,}/g) || [];
      var pick = "";
      if (yStem) {
        for (var ti = 0; ti < toks.length; ti++) {
          if (toks[ti].toLowerCase().indexOf(yStem) === 0) { pick = toks[ti]; break; }
        }
      }
      if (!pick) {
        for (var tj = 0; tj < toks.length; tj++) {
          var lw = toks[tj].toLowerCase();
          if (!CHUNK_STOPWORDS[lw] && lw.length >= 5 && lw.length > pick.length) pick = toks[tj];
        }
      }
      if (!pick && toks.length) pick = toks[0];
      dedup.push({ text: pick || "", tag: "词汇", mean: "", src: "fallback", prio: 30, start: -1, end: -1, wc: 1 });
    }

    return { best: dedup[0], list: dedup };
  }

  function extractChunk(en, chunks, customTarget, yellowWord) {
    var r = extractChunkCandidates(en, {
      grammarCards: chunks,
      customTarget: customTarget,
      yellowWord: yellowWord
    });
    return r.best;
  }

  // === Linguistic Engines: 2) Sense-Group Splitter (4-6 Natural Meaning Chunks) ===
  function splitSenseGroups(en, zhAlign) {
    if (zhAlign && Array.isArray(zhAlign.chunks) && zhAlign.chunks.length >= 2) {
      var aiGroups = [];
      for (var zi = 0; zi < zhAlign.chunks.length; zi++) {
        var zg = zhAlign.chunks[zi] && String(zhAlign.chunks[zi].en || "").trim();
        if (zg) aiGroups.push(zg);
      }
      if (aiGroups.length >= 2) return aiGroups;
    }
    var words = String(en || "").trim().split(/\s+/).filter(Boolean);
    if (words.length <= 4) return words.map(function (w) { return w; });

    var groups = [];
    var cur = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var lo = w.toLowerCase().replace(/[^a-z']/g, "");
      var prevEndsPunct = cur.length > 0 && /[,;:.!?]$/.test(cur[cur.length - 1]);
      if (cur.length >= 2 && (prevEndsPunct || (SPLIT_STARTERS[lo] && cur.length >= 2) || cur.length >= 4)) {
        groups.push(cur.join(" "));
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length) {
      if (cur.length === 1 && groups.length > 0) {
        groups[groups.length - 1] += " " + cur[0];
      } else {
        groups.push(cur.join(" "));
      }
    }
    // Cap at max 6 groups by merging shortest adjacent pair
    while (groups.length > 6) {
      var bestIdx = 0, bestLen = 999;
      for (var j = 0; j < groups.length - 1; j++) {
        var l = groups[j].length + groups[j + 1].length;
        if (l < bestLen) { bestLen = l; bestIdx = j; }
      }
      groups.splice(bestIdx, 2, groups[bestIdx] + " " + groups[bestIdx + 1]);
    }
    return groups;
  }

  function deterministicShuffle(arr, seedStr) {
    var out = arr.map(function (text, origIdx) { return { text: text, origIdx: origIdx }; });
    var h = 0;
    for (var i = 0; i < seedStr.length; i++) h = ((h << 5) - h + seedStr.charCodeAt(i)) | 0;
    for (var j = out.length - 1; j > 0; j--) {
      h = (h * 1664525 + 1013904223) | 0;
      var k = Math.abs(h) % (j + 1);
      var tmp = out[j]; out[j] = out[k]; out[k] = tmp;
    }
    // Ensure it's not accidentally already in exact original order
    if (out.length > 1 && out.every(function (x, idx) { return x.origIdx === idx; })) {
      var t0 = out[0]; out[0] = out[1]; out[1] = t0;
    }
    return out;
  }

  function loadSkelCache() {
    try {
      var raw = localStorage.getItem(LS_SKEL_CACHE);
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
    } catch (_) { return {}; }
  }

  function saveSkelCache(map) {
    try { localStorage.setItem(LS_SKEL_CACHE, JSON.stringify(map || {})); } catch (_) {}
  }

  function normSkelCompare(s) {
    return String(s || "")
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\s+([,.;:!?])/g, "$1")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function skelCacheKey(en) {
    return normSkelCompare(en);
  }

  function validateSkeleton(en, chunks, coreIdx) {
    if (!Array.isArray(chunks) || chunks.length < 2 || chunks.length > 6) return null;
    var cIdx = Number(coreIdx);
    if (!isFinite(cIdx) || cIdx < 0 || cIdx >= chunks.length) return null;
    var clean = [];
    for (var i = 0; i < chunks.length; i++) {
      var c = chunks[i];
      var txt = (typeof c === "string") ? c.trim() : String((c && c.text) || "").trim();
      if (!txt) return null;
      var role = (i === cIdx) ? "core" : (i < cIdx ? "pre" : "post");
      var lbl = (c && typeof c === "object" && c.label) ? String(c.label).trim().slice(0, 6) : (role === "core" ? "主干" : (role === "pre" ? "前置" : "细节"));
      var rel = (c && typeof c === "object" && c.rel) ? String(c.rel).trim().slice(0, 14) : "";
      var host = (c && typeof c === "object" && c.host) ? String(c.host).trim().slice(0, 24) : "";
      var zhSeg = (c && typeof c === "object" && c.zhSeg) ? String(c.zhSeg).trim().slice(0, 40) : "";
      var why = (c && typeof c === "object" && c.why) ? String(c.why).trim().slice(0, 80) : "";
      var fn = (c && typeof c === "object" && c.fn) ? String(c.fn).trim().slice(0, 80) : "";
      var posWhy = (c && typeof c === "object" && c.posWhy) ? String(c.posWhy).trim().slice(0, 80) : "";
      var slotHint = (c && typeof c === "object" && c.slotHint) ? String(c.slotHint).trim().slice(0, 24) : "";
      var form = (c && typeof c === "object" && c.form) ? String(c.form).trim().slice(0, 24) : "";
      var pattern = (c && typeof c === "object" && c.pattern) ? String(c.pattern).trim().slice(0, 60) : "";
      var tip = (c && typeof c === "object" && c.tip) ? String(c.tip).trim().slice(0, 60) : "";
      var movable = (c && typeof c === "object" && c.movable) ? String(c.movable).trim().slice(0, 40) : "";
      var kind = (c && typeof c === "object" && c.kind) ? String(c.kind).trim() : (role === "core" ? "core" : (lbl === "定语" ? "noun" : "clause"));
      clean.push({ text: txt, role: role, label: lbl, rel: rel, host: host, zhSeg: zhSeg, why: why, fn: fn, posWhy: posWhy, slotHint: slotHint, form: form, pattern: pattern, tip: tip, movable: movable, kind: kind });
    }
    var assembled = clean.map(function (x) { return x.text; }).join(" ");
    if (normSkelCompare(assembled) !== normSkelCompare(en)) return null;
    return { chunks: clean, coreIdx: cIdx };
  }

  function guessDetailRel(txt, label, isPre) {
    var lo = String(txt || "").trim().toLowerCase();
    if (/^(?:that|which|who|whom|whose|where)\b/.test(lo)) return "← 修饰前词";
    if (label === "让步") return isPre ? "前置让步" : "补充让步";
    if (label === "原因") return "补充原因";
    if (label === "条件") return isPre ? "前置条件" : "设定条件";
    if (label === "时间") return "限定时间";
    if (label === "目的") return "说明目的";
    if (label === "方式") return "补充方式";
    if (label === "状语") return "场景 / 地点";
    return isPre ? "前置背景" : "补充细节";
  }

  function guessDetailLabel(txt, isPre) {
    var lo = String(txt || "").trim().toLowerCase();
    if (/^(?:although|though|even though|despite|in spite of|while)\b/.test(lo)) return "让步";
    if (/^(?:because|since|as|due to|thanks to|for fear)\b/.test(lo)) return "原因";
    if (/^(?:if|unless|provided|as long as|in case)\b/.test(lo)) return "条件";
    if (/^(?:when|whenever|before|after|until|till|during|as soon as|yesterday|today|tomorrow|last|next|this morning|this evening|at night)\b/.test(lo)) return "时间";
    if (/^(?:in|on|at|near|under|behind|inside|outside|across|through|at the|on the|in the)\b/.test(lo)) return "状语";
    if (/^(?:that|which|who|whom|whose|where)\b/.test(lo)) return "定语";
    if (/^(?:in order to|so that|to)\b/.test(lo)) return "目的";
    if (/^(?:without|with|by)\b/.test(lo)) return "方式";
    return isPre ? "前置" : "细节";
  }

  function splitRightTail(mainStr) {
    var s = String(mainStr || "").trim();
    var words = s.split(/\s+/).filter(Boolean);
    if (words.length < 7) return [s];
    var parts = [];
    var cur = [];
    var TAIL_CONJ = { because:1, although:1, though:1, unless:1, until:1, before:1, after:1, while:1, when:1, where:1, which:1, who:1, that:1, despite:1, without:1, during:1, through:1 };
    var PREP_TAIL = { in:1, on:1, at:1, with:1, for:1, by:1, from:1 };
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var lo = w.toLowerCase().replace(/[^a-z']/g, "");
      var prevComma = cur.length >= 3 && /[,;]$/.test(cur[cur.length - 1]);
      var twoWord = (i + 1 < words.length) ? (lo + " " + words[i + 1].toLowerCase().replace(/[^a-z']/g, "")) : "";
      var isTwoStart = (twoWord === "in order" || twoWord === "so that" || twoWord === "in spite" || twoWord === "as soon" || twoWord === "due to");
      var isBreak = false;
      if (parts.length === 0) {
        if (cur.length >= 3 && (prevComma || isTwoStart || TAIL_CONJ[lo])) isBreak = true;
        else if (cur.length >= 4 && PREP_TAIL[lo] && (words.length - i) >= 3) isBreak = true;
      } else {
        if (cur.length >= 2 && (prevComma || isTwoStart || TAIL_CONJ[lo])) isBreak = true;
        else if (cur.length >= 3 && PREP_TAIL[lo] && (words.length - i) >= 2) isBreak = true;
      }
      if (isBreak && parts.length < 4) {
        parts.push(cur.join(" "));
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length) {
      if (cur.length === 1 && parts.length > 0) parts[parts.length - 1] += " " + cur[0];
      else parts.push(cur.join(" "));
    }
    return parts;
  }

  function buildAutoSkeleton(en) {
    var s = String(en || "").trim().replace(/\s+/g, " ");
    var words = s.split(" ").filter(Boolean);
    if (words.length < 6) return null;

    var rawChunks = [];
    var coreIdx = 0;

    // Case A: Explicit leading adverbial/concessive clause before comma
    var leadM = s.match(/^((?:Although|Though|Even though|While|Because|Since|When|Whenever|If|Unless|Before|After|Despite|In spite of|As soon as|To [a-z]+)\b[^,]{4,90},)\s+(.+)$/i);
    if (leadM && leadM[2].split(/\s+/).length >= 3) {
      rawChunks.push({ text: leadM[1].trim(), label: guessDetailLabel(leadM[1], true) });
      var tailParts = splitRightTail(leadM[2].trim());
      coreIdx = 1;
      for (var ti = 0; ti < tailParts.length; ti++) {
        rawChunks.push({ text: tailParts[ti], label: ti === 0 ? "主干" : guessDetailLabel(tailParts[ti], false) });
      }
    } else {
      // Case B: Clear right-branching main clause + trailing modifiers
      var rightParts = splitRightTail(s);
      if (rightParts.length < 2) return null;
      coreIdx = 0;
      for (var ri = 0; ri < rightParts.length; ri++) {
        rawChunks.push({ text: rightParts[ri], label: ri === 0 ? "主干" : guessDetailLabel(rightParts[ri], false) });
      }
    }

    var v = validateSkeleton(s, rawChunks, coreIdx);
    if (!v) return null;
    v.tip = "";
    v.source = "auto";
    return v;
  }

  function extractHeadWordFromEn(enTxt) {
    var clean = String(enTxt || "").replace(/[,.;:!?]+$/g, "").trim();
    var words = clean.split(/\s+/).filter(Boolean);
    var stop = { the:1, a:1, an:1, of:1, to:1, in:1, on:1, at:1, for:1, with:1, by:1, from:1, that:1, which:1, who:1, whom:1, whose:1, and:1, or:1, but:1, is:1, are:1, was:1, were:1, be:1, been:1 };
    for (var i = words.length - 1; i >= 0; i--) {
      var w = words[i].replace(/^[^a-zA-Z]+|[^a-zA-Z'-]+$/g, "");
      if (w.length >= 2 && !stop[w.toLowerCase()]) return w;
    }
    return "";
  }

  function buildSkeletonFromZhAlign(item) {
    if (!item || !item.en || !item.zhAlign || !Array.isArray(item.zhAlign.chunks) || item.zhAlign.chunks.length < 2) return null;
    var raw = item.zhAlign.chunks;
    var segs = Array.isArray(item.zhAlign.zhSegs) ? item.zhAlign.zhSegs : [];
    var segById = Object.create(null);
    for (var si = 0; si < segs.length; si++) {
      var sg = segs[si];
      if (!sg || !sg.ref || !sg.text) continue;
      if (!segById[sg.ref]) segById[sg.ref] = [];
      segById[sg.ref].push(String(sg.text).trim());
    }
    // Group adjacent core chunks (no targetId & core-like role) into one clean Core chunk
    function isCoreLike(c) {
      if (!c) return false;
      var r = String(c.role || "");
      var rl = String(c.rule || "");
      if (c.targetId || /定语|状语|状从|补语|同位|插/.test(r) || /后置|后移|前置/.test(rl)) return false;
      return /主语|谓语|宾语|表语|主句|主干|核心/.test(r) || !c.targetId;
    }
    var grouped = [];
    var idToGroup = Object.create(null);
    for (var i = 0; i < raw.length; i++) {
      var c = raw[i];
      if (!c || !c.en) continue;
      var coreFlag = isCoreLike(c);
      if (coreFlag && grouped.length > 0 && grouped[grouped.length - 1]._isCore) {
        var prev = grouped[grouped.length - 1];
        prev.text = (prev.text + " " + String(c.en).trim()).replace(/\s+([,.;:!?])/g, "$1");
        prev._ids.push(c.id || ("c" + i));
        prev._roles.push(c.role || "");
        if (c.bridge) prev._bridges.push(c.bridge);
        if (c.trap && (c.trap.why || c.trap.note)) prev._tips.push(c.trap.why || c.trap.note);
        idToGroup[c.id || ("c" + i)] = grouped.length - 1;
      } else {
        var gIdx = grouped.length;
        grouped.push({
          text: String(c.en).trim(),
          _isCore: coreFlag,
          _ids: [c.id || ("c" + i)],
          _roles: [c.role || ""],
          _rule: String(c.rule || "").trim(),
          _targetId: c.targetId || c.corefId || "",
          _bridges: c.bridge ? [c.bridge] : [],
          _tips: (c.trap && (c.trap.why || c.trap.note)) ? [c.trap.why || c.trap.note] : []
        });
        idToGroup[c.id || ("c" + i)] = gIdx;
      }
    }
    if (grouped.length < 2) return null;
    // Pick coreIdx (longest core-like group, or fallback to first group without targetId)
    var coreIdx = -1, bestLen = -1;
    for (var gi = 0; gi < grouped.length; gi++) {
      if (grouped[gi]._isCore && grouped[gi].text.length > bestLen) {
        bestLen = grouped[gi].text.length;
        coreIdx = gi;
      }
    }
    if (coreIdx < 0) coreIdx = 0;

    var mapped = grouped.map(function (g, idx) {
      var isC = idx === coreIdx;
      var zhPieces = [];
      for (var k = 0; k < g._ids.length; k++) {
        var arr = segById[g._ids[k]];
        if (arr && arr.length) zhPieces = zhPieces.concat(arr);
      }
      var zhSeg = zhPieces.join("|");
      var roleStr = g._roles.filter(Boolean).join("/") || (isC ? "主句主干" : "修饰成分");
      var isNoun = !isC && (/定语|同位/.test(roleStr + g._rule) || (g._targetId && idToGroup[g._targetId] !== undefined && !/状语|状从/.test(roleStr)));
      var hostWord = "";
      if (!isC) {
        if (isNoun && g._targetId && idToGroup[g._targetId] !== undefined) {
          hostWord = extractHeadWordFromEn(grouped[idToGroup[g._targetId]].text);
        }
        if (!hostWord) hostWord = isNoun ? extractHeadWordFromEn(grouped[coreIdx].text) : "整句";
      }
      var form = isC ? "主句主干" : roleStr;
      var slotHint = isC ? "主干" : (isNoun && hostWord && hostWord !== "整句" ? ("限定 " + hostWord) : roleStr);
      var rel = isC ? "主干" : (isNoun && hostWord && hostWord !== "整句" ? ("← 限定 " + hostWord) : (g._rule || roleStr));
      var bridgeTxt = g._bridges.join("；");
      var fn = isC
        ? ("全句主句核心" + (bridgeTxt ? ("（" + bridgeTxt + "）") : "") + "，陈述主要命题。")
        : ("作" + roleStr + (bridgeTxt ? ("（" + bridgeTxt + "）") : "") + (isNoun && hostWord !== "整句" ? ("，限定先行词 " + hostWord + "。") : "，修饰主句命题。"));
      var posWhy = isC
        ? "句法中心位置，各定语及状语成分均围绕主句展开。"
        : (isNoun
          ? ("须紧邻先行词 " + (hostWord || "中心词") + " 之后" + (g._rule ? ("（" + g._rule + "）") : "") + "，不可移位。")
          : ((idx < coreIdx ? "前置作句首状语；亦可后置于句尾。" : "通常位于句尾作状语；亦可整体前移至句首。") + (g._rule ? ("（" + g._rule + "）") : "")));
      var movable = isC ? "核心主句" : (isNoun ? ("须紧跟 " + (hostWord || "先行词") + "，不可前移") : (idx < coreIdx ? "可移至句尾" : "可移至句首"));
      return {
        text: g.text,
        role: isC ? "core" : (idx < coreIdx ? "pre" : "post"),
        label: roleStr,
        rel: rel,
        slotHint: slotHint,
        form: form,
        kind: isC ? "core" : (isNoun ? "noun" : "clause"),
        host: hostWord,
        zhSeg: zhSeg,
        fn: fn,
        posWhy: posWhy,
        pattern: "",
        tip: g._tips.join("；"),
        movable: movable
      };
    });

    var v = validateSkeleton(item.en, mapped, coreIdx);
    if (!v) return null;
    v.source = "zhAlign";
    return v;
  }

  function getSkeletonForItem(item) {
    if (!item || !item.en) return null;
    var cache = loadSkelCache();
    var key = skelCacheKey(item.en);
    if (cache[key]) {
      var v = validateSkeleton(item.en, cache[key].chunks, cache[key].coreIdx);
      if (v) {
        v.tip = cache[key].tip || "";
        v.source = cache[key].source || "ai";
        return v;
      }
    }
    var fromAlign = buildSkeletonFromZhAlign(item);
    if (fromAlign) return fromAlign;
    return buildAutoSkeleton(item.en);
  }

  function findYellowWordInSentence(en, yellowMap) {
    if (!yellowMap) return "";
    var toks = String(en || "").toLowerCase().replace(/[^a-z'\s-]/g, " ").split(/\s+/).filter(Boolean);
    for (var i = 0; i < toks.length; i++) {
      var lo = toks[i];
      if (lo.length < 3) continue;
      if (yellowMap[lo]) return yellowMap[lo];
      var stems = [];
      if (lo.endsWith("ies") && lo.length > 4) stems.push(lo.slice(0, -3) + "y");
      if (lo.endsWith("ied") && lo.length > 4) stems.push(lo.slice(0, -3) + "y");
      if (lo.endsWith("ing") && lo.length > 5) { stems.push(lo.slice(0, -3)); stems.push(lo.slice(0, -3) + "e"); }
      if (lo.endsWith("ed") && lo.length > 4) { stems.push(lo.slice(0, -2)); stems.push(lo.slice(0, -1)); }
      if (lo.endsWith("es") && lo.length > 4) stems.push(lo.slice(0, -2));
      if (lo.endsWith("s") && lo.length > 3) stems.push(lo.slice(0, -1));
      for (var k = 0; k < stems.length; k++) {
        if (yellowMap[stems[k]]) return yellowMap[stems[k]];
      }
    }
    return "";
  }

  // === Load Live Sentence Pool ===
  async function loadLivePool() {
    var b = bridge();
    var yellowMap = Object.create(null);
    var yellowRecs = (b && typeof b.getYellowRecords === "function") ? b.getYellowRecords() : [];
    for (var yi = 0; yi < yellowRecs.length; yi++) {
      var yr = yellowRecs[yi];
      if (yr && yr[1]) yellowMap[String(yr[1]).toLowerCase()] = String(yr[1]);
    }

    var pool = [];
    var seenKeys = Object.create(null);

    if (b && typeof b.getArticleSentences === "function") {
      try {
        var res = await b.getArticleSentences();
        var sents = Array.isArray(res.sentences) ? res.sentences : [];
        for (var i = 0; i < sents.length; i++) {
          var s = sents[i];
          if (!s || !s.en) continue;
          var k = String(s.en).toLowerCase().replace(/\s+/g, " ").trim();
          if (seenKeys[k]) continue;
          seenKeys[k] = 1;
          var yw = findYellowWordInSentence(s.en, yellowMap);
          pool.push({
            id: "art_" + i,
            en: s.en,
            zh: s.zh || "",
            source: s.artTitle || "精读文章",
            folderId: "art:" + (s.artId || "default"),
            folderName: s.artTitle || "精读文章",
            isDue: !!s.isDue,
            starred: !!s.starred,
            yellowWord: yw,
            zhAlign: s.zhAlign || null,
            artObj: s.artObj || null,
            sentObj: s.sentObj || null,
            _chunkReady: false,
            _customTarget: "",
            chunkCandidates: null,
            chunkIdx: 0,
            chunkText: "",
            chunkTag: "",
            chunkMean: "",
            chunks: Array.isArray(s.grammarCards) ? s.grammarCards : []
          });
        }
      } catch (_) {}
    }

    if (b && typeof b.getYellowExamples === "function") {
      try {
        var yEx = b.getYellowExamples();
        for (var j = 0; j < yEx.length; j++) {
          var ex = yEx[j];
          if (!ex || !ex.en) continue;
          var ek = String(ex.en).toLowerCase().replace(/\s+/g, " ").trim();
          if (seenKeys[ek]) continue;
          seenKeys[ek] = 1;
          pool.push({
            id: "yex_" + j,
            en: ex.en,
            zh: ex.zh || "",
            source: "标黄词例句",
            folderId: "vocab:yellow",
            folderName: "标黄词例句",
            isDue: true,
            starred: !!(b.isStarred && b.isStarred(ex.en)),
            yellowWord: ex.word,
            _chunkReady: false,
            _customTarget: "",
            chunkCandidates: null,
            chunkIdx: 0,
            chunkText: "",
            chunkTag: "",
            chunkMean: "",
            chunks: []
          });
        }
      } catch (_) {}
    }

    var customs = loadCustomSets();
    for (var ci = 0; ci < customs.length; ci++) {
      var cs = customs[ci];
      if (!cs || !cs.en) continue;
      var ck = String(cs.en).toLowerCase().replace(/\s+/g, " ").trim();
      if (seenKeys[ck]) continue;
      seenKeys[ck] = 1;
      var cyw = findYellowWordInSentence(cs.en, yellowMap);
      var cFolder = (cs.folderName || cs.source || "自定义句集").trim() || "自定义句集";
      pool.push({
        id: cs.id || ("cust_" + ci),
        customId: cs.id || ("cust_" + ci),
        en: cs.en,
        zh: cs.zh || "",
        source: cFolder,
        folderId: "custom:" + cFolder,
        folderName: cFolder,
          zhAlign: cs.zhAlign || null,
        isDue: true,
        starred: !!(b && b.isStarred && b.isStarred(cs.en)),
        yellowWord: cyw,
        _chunkReady: false,
        _customTarget: cs.target || "",
        chunkCandidates: null,
        chunkIdx: 0,
        chunkText: "",
        chunkTag: "",
        chunkMean: "",
        chunks: []
      });
    }

    var _localStars = loadLocalStars();
    for (var _lsi = 0; _lsi < pool.length; _lsi++) {
      if (!pool[_lsi].starred && _localStars[String(pool[_lsi].en || "").trim().toLowerCase()]) {
        pool[_lsi].starred = true;
      }
    }
    state.pool = pool;
    var fMap = Object.create(null);
    var fList = [];
    for (var fi = 0; fi < pool.length; fi++) {
      var pit = pool[fi];
      if (!fMap[pit.folderId]) {
        fMap[pit.folderId] = { id: pit.folderId, name: pit.folderName, items: [] };
        fList.push(fMap[pit.folderId]);
      }
      fMap[pit.folderId].items.push(pit);
    }
    state.folderCache = fList;
    rebuildQueue();
  }

  function ensureItemChunk(item) {
    if (!item || item._chunkReady) return item;
    var chRes = extractChunkCandidates(item.en, {
      grammarCards: item.chunks,
      zhAlign: item.zhAlign || null,
      artObj: item.artObj || null,
      sentObj: item.sentObj || null,
      customTarget: item._customTarget || "",
      yellowWord: item.yellowWord || ""
    });
    var best = chRes.best || { text: "", tag: "搭配", mean: "" };
    item.chunkCandidates = chRes.list || [best];
    item.chunkIdx = 0;
    item.chunkText = best.text;
    item.chunkTag = best.tag;
    item.chunkMean = best.mean || "";
    item._chunkReady = true;
    return item;
  }

  function refreshYellowFlags() {
    var b = bridge();
    var yellowMap = Object.create(null);
    var yellowRecs = (b && typeof b.getYellowRecords === "function") ? b.getYellowRecords() : [];
    for (var yi = 0; yi < yellowRecs.length; yi++) {
      var yr = yellowRecs[yi];
      if (yr && yr[1]) yellowMap[String(yr[1]).toLowerCase()] = String(yr[1]);
    }
    for (var i = 0; i < state.pool.length; i++) {
      var it = state.pool[i];
      it.yellowWord = findYellowWordInSentence(it.en, yellowMap);
      if (b && typeof b.isStarred === "function") it.starred = b.isStarred(it.en);
    }
  }

  // === v3.8.35: 7-Bucket Academic Weak-Syntax Engine (Option B) ===
  var WEAK_SYNTAX_STORAGE_KEY = "ld_sent_weak_syntax_v1";
  var WEAK_SYNTAX_BUCKETS = [
    "定语从句",
    "状语从句",
    "非谓语动词",
    "倒装与强调",
    "虚拟与情态",
    "名词性从句",
    "长难并列与插入"
  ];

  function classifySentenceBuckets(en) {
    var s = String(en || "").trim();
    if (!s) return [];
    var lo = s.toLowerCase();
    var out = [];
    function add(b) { if (out.indexOf(b) === -1) out.push(b); }

    // 1. 定语从句 (Relative clauses)
    if (/(?:,\s*|\b(?:the|a|an|those|people|things|way|reason|time|place|person|book|study|research|system|process|policy|model|data|fact|idea|point|case|issue|problem|method|factor|period|year|world|city|country)\s+(?:\w+\s+){0,2})(?:which|who|whom|whose|where|when|why)\b|\b(?:in|on|at|for|with|by|to|from|of|through|under|during)\s+which\b|\bthat\s+(?:is|are|was|were|has|have|had|can|could|will|would|may|might|must|should|makes?|leads?|shows?|allows?|enables?|requires?|helps?|causes?|creates?|provides?|offers?|affects?|influences?|depends?|relies?|focuses?|tends?|seems?|appears?|remains?|becomes?|involves?|includes?|contains?|represents?|reflects?|suggests?|indicates?|demonstrates?|reveals?)\b/i.test(lo)) {
      add("定语从句");
    }
    // 2. 状语从句 (Adverbial clauses)
    if (/\b(?:although|though|even though|even if|whereas|while|unless|until|unless|provided that|assuming that|in case|so that|such that|as long as|as soon as|now that|given that|because|since|whenever|wherever|however|no matter|once|before|after)\b/i.test(lo)) {
      add("状语从句");
    }
    // 3. 非谓语动词 (Non-finite: participles, gerunds, infinitives)
    if (/^(?:having|being|seeing|knowing|considering|given|compared|faced|based|born|driven|inspired|encouraged|forced|asked|told|left|made|found|seen|heard|used|designed|built|written|spoken|known|called|named|to\s+[a-z]{2,})\b/i.test(lo)
        || /,\s*(?:making|leading|causing|resulting|creating|allowing|enabling|leaving|forcing|showing|indicating|suggesting|revealing|reflecting|providing|offering|including|involving|requiring|using|taking|giving|bringing|having|being|followed|driven|based|compared|compared|compared|accompanied|surrounded|supported|backed|linked|tied|related|known|called|seen|found)\b/i.test(lo)
        || /\b(?:in order to|so as to|too\s+\w+\s+to|enough\s+to)\b/i.test(lo)) {
      add("非谓语动词");
    }
    // 4. 倒装与强调 (Inversion & Cleft/Emphatic)
    if (/\b(?:not only\s+(?:do|does|did|is|are|was|were|has|have|had|can|could|will|would|should|may|might)|never\s+(?:have|has|had|did|do|does|will|would|can|could)|rarely\s+(?:do|does|did|have|has|had|is|are)|seldom\s+(?:do|does|did|have|has|had|is|are)|hardly\s+(?:had|did)|scarcely\s+(?:had|did)|no sooner\s+(?:had|did)|little\s+(?:did|do|does)|only\s+(?:when|if|by|after|in|then|through)\b[^,.]{1,50}\b(?:did|do|does|can|could|will|would|is|are|was|were|have|has|had)|it\s+(?:is|was)\s+[^,.]{1,50}\s+(?:that|who)\b|not until\b)/i.test(lo)) {
      add("倒装与强调");
    }
    // 5. 虚拟与情态 (Subjunctive & Modal counterfactuals)
    if (/\b(?:would have|could have|should have|might have|must have|needn't have|ought to have|were\s+(?:i|he|she|it|we|they)\s+to|had\s+(?:i|he|she|it|we|they)\s+\w+(?:ed|en|been|known|seen|done|gone|made|taken)|if\s+(?:i|he|she|it)\s+were\b|wish\s+(?:i|we|they|he|she)\s+(?:were|had|could|would)|as if\s+[^,.]{1,30}\b(?:were|had)|it is (?:high |about )?time\b|insist|suggest|recommend|demand|require|propose|urge)\b[^.]{0,40}\b(?:should|be|were|had)\b|\b(?:would|could|should|might)\s+have\s+\w+/i.test(lo)) {
      add("虚拟与情态");
    }
    // 6. 名词性从句 (Noun clauses: subject/object/predicative/appositive)
    if (/^(?:what|whether|that|how|why|whoever|whatever|whichever)\s+[a-z]+\b/i.test(lo)
        || /\b(?:the fact that|the idea that|the belief that|the claim that|the notion that|the possibility that|the evidence that|the reason is that|the truth is that|it is (?:clear|obvious|evident|likely|possible|true|important|essential|crucial|necessary|surprising|remarkable|worth noting|widely believed|well known) that|whether\s+[^,.]{2,40}\s+or\b)/i.test(lo)) {
      add("名词性从句");
    }
    // 7. 长难并列与插入 (Complex coordination, parentheticals, appositives, long sentences)
    var wordCount = s.split(/\s+/).filter(Boolean).length;
    if (/—|--|\([^)]{8,}\)|;\s*[a-z]|,\s*(?:however|moreover|furthermore|nevertheless|nonetheless|therefore|consequently|meanwhile|indeed|in fact|for example|for instance|in particular|on the other hand|as a result|by contrast|in addition)\s*,/i.test(s)
        || (wordCount >= 18 && out.length === 0)) {
      add("长难并列与插入");
    }
    return out;
  }

  function loadWeakMap() {
    try {
      var raw = localStorage.getItem(WEAK_SYNTAX_STORAGE_KEY);
      if (!raw) return { buckets: {}, sents: {} };
      var obj = JSON.parse(raw);
      if (!obj || typeof obj !== "object") return { buckets: {}, sents: {} };
      return {
        buckets: (obj.buckets && typeof obj.buckets === "object") ? obj.buckets : {},
        sents: (obj.sents && typeof obj.sents === "object") ? obj.sents : {}
      };
    } catch (e) {
      return { buckets: {}, sents: {} };
    }
  }

  function saveWeakMap(data) {
    try {
      localStorage.setItem(WEAK_SYNTAX_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  // Option B: error -> +1 (cap 5), pass -> -1 (min 0), blind_pass -> instant clear 0
  function recordWeakSyntax(en, outcome) {
    var key = String(en || "").trim();
    if (!key) return loadWeakMap();
    var buckets = classifySentenceBuckets(key);
    if (!buckets.length) buckets = ["长难并列与插入"];
    var data = loadWeakMap();
    var prevSent = Number(data.sents[key] || 0);
    if (outcome === "error") {
      data.sents[key] = Math.min(5, prevSent + 1);
      for (var i = 0; i < buckets.length; i++) {
        var b = buckets[i];
        data.buckets[b] = Math.min(5, Number(data.buckets[b] || 0) + 1);
      }
    } else if (outcome === "blind_pass") {
      delete data.sents[key];
      for (var j = 0; j < buckets.length; j++) {
        delete data.buckets[buckets[j]];
      }
    } else if (outcome === "pass") {
      var ns = Math.max(0, prevSent - 1);
      if (ns === 0) delete data.sents[key];
      else data.sents[key] = ns;
      for (var k = 0; k < buckets.length; k++) {
        var bk = buckets[k];
        var nb = Math.max(0, Number(data.buckets[bk] || 0) - 1);
        if (nb === 0) delete data.buckets[bk];
        else data.buckets[bk] = nb;
      }
    }
    saveWeakMap(data);
    return data;
  }

  function getWeakSyntaxStats(pool) {
    var data = loadWeakMap();
    var list = Array.isArray(pool) ? pool : (state.pool || []);
    var counts = Object.create(null);
    for (var i = 0; i < WEAK_SYNTAX_BUCKETS.length; i++) counts[WEAK_SYNTAX_BUCKETS[i]] = 0;
    var weakSents = 0;
    for (var p = 0; p < list.length; p++) {
      var it = list[p];
      var bks = it._syntaxBuckets || (it._syntaxBuckets = classifySentenceBuckets(it.en));
      var isWeak = (Number(data.sents[it.en] || 0) > 0);
      for (var j = 0; j < bks.length; j++) {
        counts[bks[j]] = (counts[bks[j]] || 0) + 1;
        if (Number(data.buckets[bks[j]] || 0) > 0) isWeak = true;
      }
      if (isWeak) weakSents++;
    }
    return {
      buckets: WEAK_SYNTAX_BUCKETS.slice(),
      weights: data.buckets,
      sentWeights: data.sents,
      poolCounts: counts,
      weakTotal: weakSents
    };
  }

  function buildWeakInterleavedQueue(pool, filterBucket) {
    var list = Array.isArray(pool) ? pool : (state.pool || []);
    var data = loadWeakMap();
    var byBucket = Object.create(null);
    for (var i = 0; i < WEAK_SYNTAX_BUCKETS.length; i++) byBucket[WEAK_SYNTAX_BUCKETS[i]] = [];

    for (var p = 0; p < list.length; p++) {
      var it = list[p];
      var bks = it._syntaxBuckets || (it._syntaxBuckets = classifySentenceBuckets(it.en));
      if (filterBucket) {
        if (bks.indexOf(filterBucket) !== -1) byBucket[filterBucket].push(it);
      } else {
        for (var j = 0; j < bks.length; j++) {
          if (byBucket[bks[j]]) byBucket[bks[j]].push(it);
        }
      }
    }

    if (filterBucket) {
      var arr = byBucket[filterBucket] || [];
      arr.sort(function (a, b) { return Number(data.sents[b.en] || 0) - Number(data.sents[a.en] || 0); });
      return arr;
    }

    // Order active buckets by descending weak weight (if all 0, still interleave non-empty buckets)
    var orderedBuckets = WEAK_SYNTAX_BUCKETS.filter(function (bk) {
      return byBucket[bk] && byBucket[bk].length > 0;
    }).sort(function (a, b) {
      return Number(data.buckets[b] || 0) - Number(data.buckets[a] || 0);
    });

    // If user has active weak weights (>0), prioritize weighted buckets first
    var weighted = orderedBuckets.filter(function (bk) { return Number(data.buckets[bk] || 0) > 0; });
    var activeOrder = weighted.length ? weighted : orderedBuckets;

    for (var o = 0; o < activeOrder.length; o++) {
      byBucket[activeOrder[o]].sort(function (a, b) {
        return Number(data.sents[b.en] || 0) - Number(data.sents[a.en] || 0);
      });
    }

    // Round-robin interleave without duplicates
    var seen = Object.create(null);
    var result = [];
    var cursor = Object.create(null);
    var progress = true;
    while (progress) {
      progress = false;
      for (var bi = 0; bi < activeOrder.length; bi++) {
        var bName = activeOrder[bi];
        var bArr = byBucket[bName];
        var idx = cursor[bName] || 0;
        while (idx < bArr.length && seen[bArr[idx].en]) idx++;
        if (idx < bArr.length) {
          seen[bArr[idx].en] = 1;
          result.push(bArr[idx]);
          cursor[bName] = idx + 1;
          progress = true;
        }
      }
    }
    return result;
  }

  function rebuildQueue() {
    var sc = state.scope;
    var q = [];
    if (sc === "due") {
      q = state.pool.filter(function (x) { return x.isDue; });
      if (!q.length && state.pool.length) { state.scope = "all"; q = state.pool.slice(); }
    } else if (sc === "star") {
      q = state.pool.filter(function (x) { return x.starred; });
    } else if (sc === "yellow") {
      q = state.pool.filter(function (x) { return !!x.yellowWord; });
    } else if (sc === "weak") {
      q = buildWeakInterleavedQueue(state.pool, null);
    } else if (sc && sc.indexOf("weak:") === 0) {
      q = buildWeakInterleavedQueue(state.pool, sc.slice(5));
    } else if (sc === "all") {
      q = state.pool.slice();
    } else {
      q = state.pool.filter(function (x) { return x.folderId === sc; });
    }
    state.queue = q;
    if (state.idx >= q.length) state.idx = 0;
    if (state.idx < 0) state.idx = Math.max(0, q.length - 1);
  }

  function getCurrent() {
    if (!state.queue.length) return null;
    if (state.idx >= state.queue.length) state.idx = 0;
    return ensureItemChunk(state.queue[state.idx]);
  }

  function nextEmptySkelSlot(slots, preferAfter) {
    if (!Array.isArray(slots)) return -1;
    if (typeof preferAfter === "number" && preferAfter >= 0) {
      for (var i = preferAfter; i < slots.length; i++) {
        if (slots[i] === -1) return i;
      }
    }
    for (var j = 0; j < slots.length; j++) {
      if (slots[j] === -1) return j;
    }
    return -1;
  }

  function initScrambleForItem(item) {
    state.scramFeedbackMsg = "";
    state.scramShake = false;
    state.scramWrongPickIdx = -1;
    state.scramHostPulse = false;
    state.scramHintTier = 0;
    state.scramInspectSlot = -1;
    state.scramLastPlacedSlot = -1;
    state.scramSwapSlot = -1;
    state.scramCardEntered = false;
    state.scramSpeakFlash = "";
    state.scramStatus = "";
    state.scramHadErr = false;
    if (!item) {
      state.scramSkel = null;
      state.scramShuffled = [];
      state.scramPicked = [];
      state.scramSlots = [];
      state.scramPhase = "core";
      state.scramActiveSlot = -1;
      return;
    }
    var skel = (state.scramStyle === "backbone") ? getSkeletonForItem(item) : null;
    state.scramSkel = skel;
    if (skel) {
      var texts = skel.chunks.map(function (c) { return c.text; });
      var sh = deterministicShuffle(texts, item.id + item.en + ":skel");
      for (var i = 0; i < sh.length; i++) {
        var meta = skel.chunks[sh[i].origIdx];
        sh[i].role = meta.role;
        sh[i].label = meta.label;
        sh[i].rel = meta.rel || (meta.role === "core" ? "主干" : guessDetailRel(meta.text, meta.label, meta.role === "pre"));
        sh[i].host = meta.host || (meta.role === "core" ? "" : (meta.label === "定语" ? "前词" : "整句"));
        sh[i].zhSeg = meta.zhSeg || "";
        sh[i].why = meta.why || "";
        sh[i].fn = meta.fn || "";
        sh[i].posWhy = meta.posWhy || "";
        sh[i].slotHint = meta.slotHint || "";
        sh[i].form = meta.form || "";
        sh[i].pattern = meta.pattern || "";
        sh[i].tip = meta.tip || "";
        sh[i].movable = meta.movable || "";
        sh[i].kind = meta.kind || (meta.role === "core" ? "core" : (meta.label === "定语" ? "noun" : "clause"));
      }
      state.scramShuffled = sh;
      state.scramPicked = [];
      state.scramPhase = "core";
      state.scramSlots = skel.chunks.map(function () { return -1; });
      state.scramActiveSlot = -1;
    } else {
      var groups = splitSenseGroups(item.en, item.zhAlign);
      state.scramShuffled = deterministicShuffle(groups, item.id + item.en);
      state.scramPicked = [];
      state.scramSlots = [];
      state.scramPhase = "linear";
      state.scramActiveSlot = -1;
    }
  }

  function tokenizeTransSentence(en) {
    return String(en || "").trim().split(/\s+/).filter(Boolean).map(function (tok) {
      var m = tok.match(/^([^A-Za-z0-9']*)([A-Za-z0-9'-]+)(.*)$/);
      if (!m) return { raw: tok, pre: "", clean: tok, punct: "", locked: false, val: "", err: false, hintStep: 0, hintText: "" };
      return { raw: tok, pre: m[1] || "", clean: m[2], punct: m[3] || "", locked: false, val: "", err: false, hintStep: 0, hintText: "" };
    });
  }

  function firstUnlockedSlot(slots) {
    for (var i = 0; i < slots.length; i++) {
      if (!slots[i].locked) return i;
    }
    return -1;
  }

  function initTransWordLock(item) {
    state.transSlots = item ? tokenizeTransSentence(item.en) : [];
    state.transActiveSlot = firstUnlockedSlot(state.transSlots);
    state.transSlotDone = state.transSlots.length > 0 && state.transActiveSlot === -1;
  }

  function initChunkSlots(item) {
    state.transSlots = (item && item.chunkText) ? tokenizeTransSentence(item.chunkText) : [];
    state.transActiveSlot = firstUnlockedSlot(state.transSlots);
    state.transSlotDone = state.transSlots.length > 0 && state.transActiveSlot === -1;
    var hid = document.getElementById("ldspHiddenInp");
    if (hid) hid.value = "";
  }

  function enterTransFixMode(item) {
    if (!item) return;
    var uWords = String(state.transVal || "").toLowerCase().replace(/[^a-z0-9'\s-]/g, "").split(/\s+/).filter(Boolean);
    var uSet = Object.create(null);
    for (var i = 0; i < uWords.length; i++) uSet[uWords[i]] = 1;
    var slots = tokenizeTransSentence(item.en);
    for (var si = 0; si < slots.length; si++) {
      var norm = slots[si].clean.toLowerCase().replace(/[’‘]/g, "'");
      if (uSet[norm]) {
        slots[si].locked = true;
        slots[si].val = slots[si].clean;
      }
    }
    state.transSlots = slots;
    state.transFixMode = true;
    state.transActiveSlot = firstUnlockedSlot(slots);
    state.transSlotDone = state.transActiveSlot === -1;
  }

  function countMissedWords(userVal, refEn) {
    var uWords = String(userVal || "").toLowerCase().replace(/[^a-z0-9'\s-]/g, "").split(/\s+/).filter(Boolean);
    var uSet = Object.create(null);
    for (var i = 0; i < uWords.length; i++) uSet[uWords[i]] = 1;
    var slots = tokenizeTransSentence(refEn);
    var miss = 0;
    for (var si = 0; si < slots.length; si++) {
      var norm = slots[si].clean.toLowerCase().replace(/[’‘]/g, "'");
      if (!uSet[norm]) miss++;
    }
    return miss;
  }

  function resetTransient() {
    if (state.mode !== "chunk") { var _hi = document.getElementById("ldspHiddenInp"); if (_hi && document.activeElement === _hi) { try { _hi.blur(); } catch (_) {} } }
    stopAudio();
    state.chunkVal = "";
    state.chunkStatus = "";
    state.chunkHadAssist = false;
    state.transVal = "";
    state.hintLevel = 0;
    state.transChecked = false;
    state.transFixMode = false;
    state.transSlots = [];
    state.transActiveSlot = 0;
    state.transSlotDone = false;
    var cur = getCurrent();
    initScrambleForItem(cur);
    if (state.mode === "chunk") {
      initChunkSlots(cur);
    } else if (state.mode === "trans" && state.transDir === "zh2en" && state.transInputMode === "wordlock") {
      initTransWordLock(cur);
    }
  }

  function step(delta) {
    if (!state.queue.length) return;
    state.idx = (state.idx + delta + state.queue.length) % state.queue.length;
    resetTransient();
    renderAll();
    var it = getCurrent();
    if (it && state.blind) speakText(it.en);
  }

  function syncHostChrome() {
    var pct = state.queue.length ? (((state.idx + 1) / state.queue.length) * 100) : 0;
    var fill = document.getElementById("studyProgressFill");
    if (fill) fill.style.width = pct.toFixed(1) + "%";
    var inFill = document.getElementById("ldspProgFill");
    if (inFill) inFill.style.width = pct.toFixed(1) + "%";
    var counter = document.getElementById("studyCounterText");
    if (counter) {
      counter.textContent = state.queue.length ? ((state.idx + 1) + " / " + state.queue.length) : "0 / 0";
    }
  }

  // === Render Left 220px Sidebar (Sentence-First) ===
  function renderSidebar() {
    var sb = document.getElementById("ldspSb");
    if (!sb) return;
    sb.classList.toggle("collapsed", !state.leftOpen);
    var body = document.getElementById("ldspSbBody");
    if (!body) return;

    var dueCnt = 0, starCnt = 0, yCnt = 0;
    for (var pi = 0; pi < state.pool.length; pi++) {
      var px = state.pool[pi];
      if (px.isDue) dueCnt++;
      if (px.starred) starCnt++;
      if (px.yellowWord) yCnt++;
    }

    var weakStats = getWeakSyntaxStats(state.pool);
    var weakActive = (state.scope === "weak" || (state.scope && state.scope.indexOf("weak:") === 0));
    var quick = [
      { id: "due", label: "到期复习", cnt: dueCnt, dot: "#4f7df3" },
      { id: "star", label: "星标句", cnt: starCnt, dot: "#d97706" },
      { id: "yellow", label: "含标黄词", cnt: yCnt, dot: "#e59a1a" },
      { id: "weak", label: "薄弱句型", cnt: weakStats.weakTotal || buildWeakInterleavedQueue(state.pool, null).length, dot: "#e11d48" },
      { id: "all", label: "全部句子", cnt: state.pool.length, dot: "#8a94a6" }
    ];

    var html = quick.map(function (q) {
      var isAct = (q.id === "weak") ? weakActive : (state.scope === q.id);
      var btn = '<button class="ldsp-sb-item' + (isAct ? " active" : "") + '" data-scope="' + q.id + '" type="button">'
        + '<span class="ldsp-dot round" style="background:' + q.dot + '"></span>'
        + '<span class="ldsp-sb-lbl">' + q.label + '</span>'
        + '<span class="ldsp-sb-cnt">' + q.cnt + '</span>'
        + '</button>';
      if (q.id === "weak" && weakActive) {
        btn += '<div class="ldsp-weak-chips">' + WEAK_SYNTAX_BUCKETS.map(function (bk) {
          var w = Number(weakStats.weights[bk] || 0);
          var c = Number(weakStats.poolCounts[bk] || 0);
          var actB = (state.scope === "weak:" + bk) ? " active" : "";
          return '<button class="ldsp-weak-chip' + actB + '" data-scope="weak:' + esc(bk) + '" type="button" title="薄弱权重 ' + w + ' · 句数 ' + c + '">'
            + esc(bk) + (w > 0 ? '<span class="wcnt">×' + w + '</span>' : (c > 0 ? '<span class="wcnt">' + c + '</span>' : ''))
            + '</button>';
        }).join("") + '</div>';
      }
      return btn;
    }).join("");

    var folders = state.folderCache || [];
    if (folders.length) {
      html += '<div class="ldsp-sep"></div>';
      if (folders.length > 8) {
        html += '<div class="ldsp-sb-search-wrap"><input class="ldsp-sb-search" id="ldspSbSearch" type="text" placeholder="搜索文章 (' + folders.length + ' 篇)…" value="' + esc(state.sbSearch || "") + '"></div>';
      }
      var kw = (state.sbSearch || "").trim().toLowerCase();
      var matched = kw
        ? folders.filter(function (f) { return String(f.name || "").toLowerCase().indexOf(kw) !== -1; })
        : folders;
      var limit = (kw || state.sbShowAllFolders) ? matched.length : Math.min(matched.length, 15);
      var cur = getCurrent();
      for (var fi = 0; fi < limit; fi++) {
        var f = matched[fi];
        var isExp = state.expandedFolder === f.id;
        var color = FOLDER_COLORS[fi % FOLDER_COLORS.length];
        html += '<button class="ldsp-folder' + (state.scope === f.id ? " active" : "") + '" data-folder="' + esc(f.id) + '" type="button">'
          + (isExp ? ICONS.chevDown : ICONS.chevRight)
          + '<span class="ldsp-dot" style="background:' + color + '"></span>'
          + '<span class="ldsp-sb-lbl">' + esc(f.name) + '</span>'
          + '<span class="ldsp-sb-cnt">' + f.items.length + '</span>'
          + '</button>';
        if (isExp) {
          html += '<div class="ldsp-sub">';
          var maxShow = Math.min(f.items.length, 30);
          for (var si = 0; si < maxShow; si++) {
            var sit = f.items[si];
            var isAct = cur && cur.id === sit.id;
            var label = sit.zh ? sit.zh.replace(/[。！？…]+$/, "") : sit.en;
            var dotCol = sit.isDue ? "var(--ui-accent,#1e46b8)" : "var(--ui-ok,#15803d)";
            html += '<button class="ldsp-sub-item' + (isAct ? " active" : "") + '" data-jump-folder="' + esc(f.id) + '" data-jump-id="' + esc(sit.id) + '" type="button">'
              + '<span class="ldsp-sub-dot" style="background:' + dotCol + '"></span>'
              + '<span class="ldsp-sb-lbl">' + esc(label) + '</span>'
              + (sit.customId ? '<span class="ldsp-sub-del" data-del-custom="' + esc(sit.customId) + '" title="删除">' + ICONS.trash + '</span>' : '')
              + '</button>';
          }
          html += '</div>';
        }
      }
      if (!kw && matched.length > limit) {
        html += '<button class="ldsp-sb-more" id="ldspSbMoreBtn" type="button">展开其余 ' + (matched.length - limit) + ' 篇</button>';
      } else if (!kw && state.sbShowAllFolders && matched.length > 15) {
        html += '<button class="ldsp-sb-more" id="ldspSbMoreBtn" type="button">收起文章列表</button>';
      }
    }
    var prevFocus = document.activeElement && document.activeElement.id === "ldspSbSearch";
    var prevSel = prevFocus ? document.activeElement.selectionStart : null;
    body.innerHTML = html;
    var sInp = document.getElementById("ldspSbSearch");
    if (sInp) {
      sInp.oninput = function () {
        state.sbSearch = this.value;
        renderSidebar();
      };
      if (prevFocus) {
        sInp.focus();
        if (prevSel !== null) { try { sInp.setSelectionRange(prevSel, prevSel); } catch (_) {} }
      }
    }
  }

  // === Render Inner 38px Bar (Folded 3 Modes + Universal 先听后看) ===
  function renderInbarLeft() {
    var box = document.getElementById("ldspInbarLeft");
    if (!box) return;
    var curLabel = "语块";
    for (var i = 0; i < MODE_META.length; i++) {
      if (MODE_META[i][0] === state.mode) { curLabel = MODE_META[i][1]; break; }
    }
    var popHtml = state.modeMenuOpen
      ? '<div class="ldsp-mode-pop" id="ldspModePop">' + MODE_META.map(function (m) {
          var act = m[0] === state.mode;
          return '<button class="ldsp-mode-opt' + (act ? " active" : "") + '" data-pick-mode="' + m[0] + '" type="button">'
            + '<span>' + m[1] + '</span>' + (act ? ICONS.check : '') + '</button>';
        }).join("") + '</div>'
      : '';

    var ctxHtml = "";
    if (state.mode === "trans") {
      ctxHtml = '<button class="ldsp-chip" id="ldspSwapDirBtn" type="button">' + ICONS.swap + ' ' + (state.transDir === "zh2en" ? "中译英" : "英译中") + '</button>'
        + (state.transDir === "zh2en"
          ? '<div class="ldsp-seg" role="group" aria-label="回译输入方式">'
            + '<button class="ldsp-seg-btn' + (state.transInputMode === "free" ? " active" : "") + '" data-trans-mode="free" type="button">自由</button>'
            + '<button class="ldsp-seg-btn' + (state.transInputMode === "wordlock" ? " active" : "") + '" data-trans-mode="wordlock" type="button">逐词锁定</button>'
            + '</div>'
          : '');
    }

    box.innerHTML = (!state.leftOpen ? '<button class="ldsp-ibtn" id="ldspOpenLeft" type="button" data-tip="展开目录">' + ICONS.panelLeft + '</button>' : '')
      + '<div class="ldsp-mode-wrap">'
      +   '<button class="ldsp-mode-trigger' + (state.modeMenuOpen ? " open" : "") + '" id="ldspModeTrigger" type="button" data-tip="切换练习模式" data-kbd="Alt+1~3">'
      +     '<span>' + curLabel + '</span>' + ICONS.chevDown
      +   '</button>'
      +   popHtml
      + '</div>'
      + (ctxHtml ? '<span class="ldsp-vsep"></span>' + ctxHtml : '');
  }

  // === Render Center Stage ===
  function renderStage() {
    var inner = document.getElementById("ldspInner");
    var countEl = document.getElementById("ldspCount");
    var drBtn = document.getElementById("ldspDrBtn");
    if (!inner) return;

    renderInbarLeft();
    if (countEl) countEl.textContent = state.queue.length ? ((state.idx + 1) + " / " + state.queue.length) : "0 / 0";
    if (drBtn) drBtn.classList.toggle("active", state.rightOpen);

    var item = getCurrent();
    if (!item) {
      inner.innerHTML = '<div class="ldsp-zh">当前分组暂无句子</div>'
        + '<div style="display:flex;gap:8px;margin-top:4px;">'
        + '<button class="ldsp-btn primary" id="ldspEmptyAll" type="button">查看全部</button>'
        + '<button class="ldsp-btn" id="ldspEmptyAdd" type="button">' + ICONS.plus + ' 添加句子</button>'
        + '</div>';
      return;
    }

    if (state.mode === "chunk") renderChunkStage(inner, item);
    else if (state.mode === "scramble") renderScrambleStage(inner, item);
    else renderTransStage(inner, item);
  }

  function selectChunkCandidate(idx) {
    var item = getCurrent();
    if (!item || !Array.isArray(item.chunkCandidates) || !item.chunkCandidates.length) return;
    var n = item.chunkCandidates.length;
    var next = ((idx % n) + n) % n;
    item.chunkIdx = next;
    var c = item.chunkCandidates[next];
    item.chunkText = c.text;
    item.chunkTag = c.tag;
    item.chunkMean = c.mean || "";
    state.chunkVal = "";
    state.chunkStatus = "";
    state.hintLevel = 0;
    initChunkSlots(item);
    renderStage();
    renderBotBar();
    renderDrawer();
  }

  function cycleChunkCandidate(delta) {
    var item = getCurrent();
    if (!item || !Array.isArray(item.chunkCandidates) || item.chunkCandidates.length < 2) return;
    selectChunkCandidate((item.chunkIdx || 0) + (delta || 1));
  }

  function renderChunkStage(el, item) {
    var chunk = item.chunkText || "";
    if (chunk && !state.transSlots.length) initChunkSlots(item);
    var re = chunk ? new RegExp(escapeRe(chunk), "i") : null;
    var replaced = false;
    var sentHtml = re
      ? esc(item.en).replace(re, function (m) {
          if (replaced) return m;
          replaced = true;
          return renderSlotArea(state.transSlots, state.transActiveSlot, true);
        })
      : esc(item.en);

    var yellowInChunk = item.yellowWord && chunk.toLowerCase().indexOf(item.yellowWord.toLowerCase().slice(0, 4)) !== -1;
    var fbHtml = "";
    var meanInline = item.chunkMean ? '<span class="ldsp-fb-mean">· ' + esc(item.chunkMean) + '</span>' : '';
    if (state.chunkStatus === "ok") {
      fbHtml = ICONS.check + '<span>正确</span>' + meanInline
        + (yellowInChunk
          ? '<button class="ldsp-btn amber" id="ldspClearYellowBtn" type="button" title="取消标黄：' + esc(item.yellowWord) + '">消黄</button>'
          : '');
    } else if (state.chunkStatus === "err") {
      fbHtml = '<span>' + esc(chunk) + '</span>' + meanInline;
    }

    var cList = Array.isArray(item.chunkCandidates) ? item.chunkCandidates : [];
    var cIdx = item.chunkIdx || 0;
    var swapHtml = cList.length > 1
      ? '<button class="ldsp-swap-btn" id="ldspSwapChunkBtn" type="button" data-tip="换空" data-kbd="Alt+C">↻ ' + (cIdx + 1) + '/' + cList.length + '</button>'
      : '';

    el.innerHTML = '<div class="ldsp-micro"><span>' + esc(item.source) + '</span>' + swapHtml + '</div>'
      + '<div class="ldsp-sent">' + sentHtml + '</div>'
      + (item.zh ? '<div class="ldsp-zh">' + esc(item.zh) + '</div>' : '')
      + '<div class="ldsp-fb ' + state.chunkStatus + '">' + fbHtml + '</div>';

    if (!state.transSlotDone && state.transActiveSlot >= 0) {
      setTimeout(focusHiddenEngine, 0);
    }
  }

  function renderHookZhHtml(zh, seg) {
    if (!zh) return "";
    if (!seg) return '<div class="ldsp-hook-zh">' + esc(zh) + '</div>';
    var pieces = String(seg).split("|").map(function(s){ return s.trim(); }).filter(Boolean);
    if (!pieces.length) return '<div class="ldsp-hook-zh">' + esc(zh) + '</div>';
    var cursor = 0, out = "", matched = false;
    for (var i = 0; i < pieces.length; i++) {
      var idx = zh.indexOf(pieces[i], cursor);
      if (idx === -1) continue;
      matched = true;
      out += esc(zh.slice(cursor, idx)) + '<span class="ldsp-zh-hi">' + esc(pieces[i]) + '</span>';
      cursor = idx + pieces[i].length;
    }
    if (!matched) return '<div class="ldsp-hook-zh">' + esc(zh) + '</div>';
    out += esc(zh.slice(cursor));
    return '<div class="ldsp-hook-zh has-hi">' + out + '</div>';
  }

  function renderTextWithHost(txt, hostWord) {
    if (!hostWord || hostWord === "整句" || hostWord === "前词") return esc(txt);
    var re = new RegExp("\\b(" + escapeRe(hostWord) + ")\\b", "i");
    if (!re.test(txt)) return esc(txt);
    return esc(txt).replace(re, '<span class="ldsp-host-word">$1</span>');
  }

  function hasHostWord(txt, hostWord) {
    if (!txt || !hostWord || hostWord === "整句" || hostWord === "前词") return false;
    return new RegExp("\\b(" + escapeRe(hostWord) + ")\\b", "i").test(txt);
  }

  function canChunkMove(ch) {
    if (!ch || ch.role === "core" || ch.kind === "noun") return false;
    var mv = String(ch.movable || "");
    if (!mv) return ch.kind === "clause";
    if (/不可|不能|须紧跟|锁死|固定/.test(mv)) return false;
    return true;
  }

  function lcFirst(s) {
    if (!s) return s;
    if (/^I(?:\s|'|$)/.test(s)) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function ucFirst(s) {
    if (!s) return s;
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function buildSwappedPreviewHtml(orderedChunks, swapPos) {
    if (!orderedChunks || orderedChunks.length < 2 || swapPos < 0 || swapPos >= orderedChunks.length) return "";
    var arr = orderedChunks.map(function (c, i) { return { text: String(c.text || "").trim(), moved: i === swapPos }; });
    var movedObj = arr.splice(swapPos, 1)[0];
    if (swapPos === 0) {
      // Move sentence-initial clause to sentence-final
      var first = arr[0];
      var last = arr[arr.length - 1];
      var endPunc = /[.!?]$/.test(last.text) ? last.text.slice(-1) : ".";
      last.text = last.text.replace(/[.!?,]+$/, "");
      first.text = ucFirst(first.text);
      movedObj.text = lcFirst(movedObj.text.replace(/[,]+$/, "")) + endPunc;
      arr.push(movedObj);
    } else {
      // Move trailing/mid clause to sentence-initial
      var origFirst = arr[0];
      var origLast = arr[arr.length - 1];
      var endP = /[.!?]$/.test(movedObj.text) ? movedObj.text.slice(-1) : (/[.!?]$/.test(origLast.text) ? origLast.text.slice(-1) : ".");
      movedObj.text = ucFirst(movedObj.text.replace(/[.!?,]+$/, "")) + ",";
      origFirst.text = lcFirst(origFirst.text);
      if (!/[.!?]$/.test(origLast.text)) origLast.text = origLast.text.replace(/[,]+$/, "") + endP;
      arr.unshift(movedObj);
    }
    return arr.map(function (seg) {
      return seg.moved ? ('<span class="ldsp-ic-swap-hi">' + esc(seg.text) + '</span>') : esc(seg.text);
    }).join(" ");
  }

  function buildProsodicPhrase(orderedChunks, focusPos, hostPos) {
    var ch = orderedChunks[focusPos];
    if (!ch) return "";
    if (ch.role === "core") return ch.text;
    if (ch.kind === "noun" && ch.host && hostPos >= 0 && orderedChunks[hostPos]) {
      var hTxt = orderedChunks[hostPos].text;
      var re = new RegExp("(?:\\b(?:the|a|an|this|that|these|those|my|our|your|his|her|their)\\s+)?(?:\\w+\\s+)?\\b" + escapeRe(ch.host) + "\\b", "i");
      var m = hTxt.match(re);
      var np = m ? m[0].trim() : ch.host;
      return np + " " + ch.text.replace(/[.!?]+$/, "");
    }
    return ch.text;
  }

  function renderSignalChipText(txt) {
    var parts = String(txt || "").trim().split(/\s+/);
    if (parts.length < 2) return '<span class="ldsp-sig-word">' + esc(txt) + '</span>';
    return '<span><span class="ldsp-sig-word">' + esc(parts[0]) + '</span> ' + esc(parts.slice(1).join(" ")) + '</span>';
  }

  function buildInspectPoints(ch) {
    if (!ch) return { fn: "", pos: "" };
    var fn = ch.fn || ch.why || "";
    var pos = ch.posWhy || ch.movable || "";
    if (!fn) {
      if (ch.role === "core") fn = "构成全句主句谓语核心，承载主要命题。";
      else if (ch.kind === "noun") fn = "作后置定语，限定先行词 " + (ch.host || "名词") + " 的指代范围。";
      else if (ch.role === "pre") fn = "作句首" + (ch.label || "状语") + "，为主句提供前提或转折条件。";
      else fn = "修饰全句谓语动作，补充" + (ch.label || "时间/原因/场景") + "信息。";
    }
    if (!pos) {
      if (ch.role === "core") pos = "句法核心位置，各从属修饰成分均依附其展开。";
      else if (ch.kind === "noun") pos = "须紧邻先行词 " + (ch.host || "中心词") + " 之后，以避免修饰歧义，不可移位。";
      else if (ch.role === "pre") pos = "前置修饰主句时后接逗号；亦可后置于句尾，语义等价。";
      else pos = "通常置于主句及定语之后；亦可整体前移至句首作状语。";
    }
    return { fn: fn, pos: pos };
  }

  function deriveSentenceAttr(skel) {
    if (!skel || !skel.chunks) return "复合句";
    var nounCnt = 0, clauseCnt = 0, hasPre = false;
    for (var i = 0; i < skel.chunks.length; i++) {
      var c = skel.chunks[i];
      if (!c || c.role === "core") continue;
      if (c.role === "pre") hasPre = true;
      if (c.kind === "noun") nounCnt++;
      else clauseCnt++;
    }
    var parts = [];
    if (nounCnt > 0) parts.push(nounCnt + " 定语");
    if (clauseCnt > 0) parts.push(clauseCnt + " 状语");
    var base = hasPre ? "前置复合句" : (nounCnt >= 2 ? "多层定语复合句" : "主从复合句");
    return parts.length ? (base + " · " + parts.join(" + ")) : "简单主干句";
  }

  function deriveSentenceFormula(skel) {
    if (!skel || !skel.chunks) return "";
    return skel.chunks.map(function (c) {
      if (c.role === "core") return "主干";
      return c.form || c.label || "修饰";
    }).join(" + ");
  }

  function buildFallbackWhy(ch) {
    var pt = buildInspectPoints(ch);
    return pt.fn + (pt.pos ? (" " + pt.pos) : "");
  }

  function getSlotAnchorLabel(skel, slotPos, blindOn) {
    if (blindOn) return slotPos < skel.coreIdx ? "前置" : "细节";
    var ch = skel && skel.chunks ? skel.chunks[slotPos] : null;
    if (!ch) return slotPos < skel.coreIdx ? "前置" : "细节";
    if (ch.slotHint) return ch.slotHint;
    if (ch.kind === "noun" && ch.host && ch.host !== "整句" && ch.host !== "前词") {
      return "限定 " + ch.host;
    }
    return ch.rel || ch.label || (slotPos < skel.coreIdx ? "前置状语" : "后置修饰");
  }

  function renderScrambleStage(el, item) {
    var sh = state.scramShuffled;
    var skel = state.scramSkel;

    if (state.scramStyle === "backbone" && skel) {
      var isCorePhase = state.scramPhase === "core";
      var isDone = state.scramStatus === "ok";
      var slots = state.scramSlots;
      var usedSet = Object.create(null);
      for (var ui = 0; ui < slots.length; ui++) {
        if (slots[ui] >= 0) usedSet[slots[ui]] = 1;
      }

      var tgtOrigIdx = isCorePhase ? skel.coreIdx : state.scramActiveSlot;
      var tgtMeta = (!isDone && tgtOrigIdx >= 0 && skel.chunks[tgtOrigIdx]) ? skel.chunks[tgtOrigIdx] : null;
      var inspectIdx = isDone
        ? (state.scramInspectSlot >= 0 ? state.scramInspectSlot : (skel.coreIdx === 0 ? 1 : 0))
        : -1;
      var focusMeta = null;
      if (isDone && inspectIdx >= 0 && slots[inspectIdx] >= 0) {
        focusMeta = sh[slots[inspectIdx]];
      } else if (!isDone && state.scramLastPlacedSlot >= 0 && slots[state.scramLastPlacedSlot] >= 0 && state.scramHintTier === 0) {
        focusMeta = sh[slots[state.scramLastPlacedSlot]];
      } else if (!isDone && tgtMeta && (!isCorePhase || state.scramHintTier >= 1)) {
        focusMeta = tgtMeta;
      }

      var activeZhSeg = "";
      if (isDone && focusMeta && focusMeta.zhSeg) activeZhSeg = focusMeta.zhSeg;
      else if (!isDone && tgtMeta && tgtMeta.zhSeg && (!isCorePhase || state.scramHintTier >= 1)) activeZhSeg = tgtMeta.zhSeg;

      var activeHostWord = "";
      if (isDone && focusMeta && focusMeta.role !== "core") activeHostWord = focusMeta.host || "";
      else if (!isDone && state.scramHintTier >= 1 && tgtMeta && tgtMeta.role !== "core") activeHostWord = tgtMeta.host || "";
      else if (!isDone && state.scramHostPulse && state.scramLastPlacedSlot >= 0 && slots[state.scramLastPlacedSlot] >= 0) {
        activeHostWord = sh[slots[state.scramLastPlacedSlot]].host || "";
      }

      // Resolve which placed slot owns activeHostWord (Core first, then any other placed chunk for 2nd-level nested hooks!)
      var focusSlotPos = isDone ? inspectIdx : (state.scramHintTier >= 1 ? tgtOrigIdx : state.scramLastPlacedSlot);
      var hostSlotPos = -1;
      if (activeHostWord && activeHostWord !== "整句" && activeHostWord !== "前词") {
        if (slots[skel.coreIdx] >= 0 && hasHostWord(sh[slots[skel.coreIdx]].text, activeHostWord)) {
          hostSlotPos = skel.coreIdx;
        } else {
          for (var hi = 0; hi < slots.length; hi++) {
            if (hi === focusSlotPos || slots[hi] < 0) continue;
            if (hasHostWord(sh[slots[hi]].text, activeHostWord)) { hostSlotPos = hi; break; }
          }
        }
      }

      var folioHtml = "";
      if (isCorePhase) {
        var waitTxt = state.scramFeedbackMsg ? state.scramFeedbackMsg : "主干";
        folioHtml = '<div class="ldsp-folio-core-wait' + (state.scramFeedbackMsg ? " is-warn" : "") + '">' + esc(waitTxt) + '</div>';
      } else {
        folioHtml = slots.map(function (shIdx, slotPos) {
          var isCorePos = slotPos === skel.coreIdx;
          if (shIdx >= 0) {
            var ch = sh[shIdx];
            var isRightSpot = ch.origIdx === slotPos;
            var isInsp = isDone && slotPos === inspectIdx;
            var hostLit = isCorePos && activeHostWord === "整句";
            var kindCls = ch.kind === "noun" ? "kind-noun" : (ch.kind === "clause" ? "kind-clause" : "");
            var nodeCls = "ldsp-node " + (isCorePos ? "is-core" : "is-detail") + (kindCls ? (" " + kindCls) : "")
              + (isCorePos && state.scramHostPulse ? " is-pulse" : "")
              + (hostLit ? " is-host-lit" : "")
              + (isDone ? " is-inspectable" : "")
              + (isInsp ? " is-inspected" : "")
              + (state.scramStatus ? (" " + state.scramStatus) : "");
            var showRel = isDone || (isCorePos && !state.scramBlind) || (!state.scramBlind && isRightSpot);
            var relTxt = isCorePos ? "主干" : (ch.rel || ch.label || "细节");
            var relHtml = showRel ? ('<span class="ldsp-node-rel">' + esc(relTxt) + '</span>') : '';
            var innerTxt = (slotPos === hostSlotPos) ? renderTextWithHost(ch.text, activeHostWord) : esc(ch.text);
            if (isDone) {
              return '<div class="' + nodeCls + '" data-inspect-slot="' + slotPos + '"><span class="ldsp-node-txt">' + innerTxt + '</span>' + relHtml + '</div>';
            }
            if (isCorePos) {
              return '<div class="' + nodeCls + '"><span class="ldsp-node-txt">' + innerTxt + '</span>' + relHtml + '</div>';
            }
            return '<div class="' + nodeCls + '"><button class="ldsp-node-txt" data-unpick-slot="' + slotPos + '" type="button">' + innerTxt + '</button>' + relHtml + '</div>';
          }
          var isTgt = slotPos === state.scramActiveSlot;
          var ph = getSlotAnchorLabel(skel, slotPos, state.scramBlind);
          return '<button class="ldsp-hook-anchor' + (isTgt ? " is-target" : "") + '" data-skel-slot="' + slotPos + '" type="button">' + esc(ph) + '</button>';
        }).join("");
      }

      var hintNudgeHtml = "";
      if (!isDone && state.scramHintTier >= 1 && tgtMeta) {
        var hText = isCorePhase
          ? "提示：先找核心主干" + (tgtMeta.zhSeg ? ("（" + tgtMeta.zhSeg.replace(/\|/g, "…") + "）") : "")
          : ("提示：找" + (tgtMeta.host && tgtMeta.host !== "整句" && tgtMeta.host !== "前词" ? ("修饰 " + tgtMeta.host + " 的") : "") + (tgtMeta.rel || tgtMeta.label || "细节"));
        hintNudgeHtml = '<div class="ldsp-hint-nudge">' + esc(hText) + '</div>';
      }

      var bankHtml = isDone ? '' : sh.map(function (chunkObj, i) {
        if (usedSet[i]) return "";
        var isWrong = state.scramWrongPickIdx === i;
        var isSigHint = state.scramHintTier >= 2 && chunkObj.origIdx === tgtOrigIdx;
        return '<button class="ldsp-hook-chip' + (isWrong ? " is-wrong" : "") + (isSigHint ? " is-sig-hint" : "") + '" data-pick="' + i + '" type="button">'
          + (isSigHint ? renderSignalChipText(chunkObj.text) : esc(chunkObj.text))
          + '</button>';
      }).join("");

      var inspectCardHtml = "";
      if (isDone && focusMeta) {
        var orderedChunks = slots.map(function (si) { return sh[si]; });
        var isC = focusMeta.role === "core";
        var formTag = focusMeta.form || focusMeta.label || (isC ? "核心主干" : (focusMeta.kind === "noun" ? "定语" : "状语"));
        var hostLabel = isC
          ? (focusMeta.form ? (focusMeta.form + " · " + deriveSentenceAttr(skel)) : deriveSentenceAttr(skel))
          : (focusMeta.host && focusMeta.host !== "整句" && focusMeta.host !== "前词"
            ? (formTag + " · 挂在 " + focusMeta.host + " 后")
            : (formTag + " · 修饰整句"));
        var patTxt = focusMeta.pattern || (isC ? deriveSentenceFormula(skel) : "");
        var tipTxt = focusMeta.tip || "";
        var movableOk = canChunkMove(focusMeta);
        var swapOn = movableOk && state.scramSwapSlot === inspectIdx;
        var swapPreviewHtml = swapOn
          ? '<div class="ldsp-ic-swap-box"><span class="ldsp-ic-swap-tag">换位</span>' + buildSwappedPreviewHtml(orderedChunks, inspectIdx) + '</div>'
          : '';
        var pts = buildInspectPoints(focusMeta);
        var cardEnterCls = state.scramCardEntered ? "" : " is-entering";
        state.scramCardEntered = true;
        var speakBtnTxt = state.scramSpeakFlash ? state.scramSpeakFlash : "读意群";
        inspectCardHtml = '<div class="ldsp-inspect-card' + cardEnterCls + '">'
          + '<div class="ldsp-ic-top">'
          +   '<span class="ldsp-ic-chunk">' + esc(focusMeta.text) + '</span>'
          +   '<span class="ldsp-ic-arrow">→</span>'
          +   '<span class="ldsp-ic-host' + (focusMeta.kind === "clause" ? " is-clause" : "") + '">' + esc(hostLabel) + '</span>'
          +   '<span class="ldsp-ic-pager" title="点击句中任意块或箭头切换">'
          +     '<button class="ldsp-ic-nav" data-inspect-step="-1" type="button" aria-label="上一块">‹</button>'
          +     '<span>' + (inspectIdx + 1) + ' / ' + slots.length + '</span>'
          +     '<button class="ldsp-ic-nav" data-inspect-step="1" type="button" aria-label="下一块">›</button>'
          +   '</span>'
          + '</div>'
          + '<div class="ldsp-ic-rows">'
          +   '<div class="ldsp-ic-row"><span class="ldsp-ic-k">作用</span><span class="ldsp-ic-v">' + esc(pts.fn) + '</span></div>'
          +   '<div class="ldsp-ic-row"><span class="ldsp-ic-k">位置</span><span class="ldsp-ic-v">' + esc(pts.pos) + '</span></div>'
          +   (patTxt ? '<div class="ldsp-ic-row"><span class="ldsp-ic-k">结构</span><span class="ldsp-ic-v is-pat">' + esc(patTxt) + '</span></div>' : '')
          +   (tipTxt ? '<div class="ldsp-ic-row"><span class="ldsp-ic-k">提醒</span><span class="ldsp-ic-v is-tip">' + esc(tipTxt) + '</span></div>' : '')
          + '</div>'
          + swapPreviewHtml
          + '<div class="ldsp-ic-actions">'
          +   '<button class="ldsp-ic-act' + (state.scramSpeakFlash ? " active" : "") + '" data-speak-group="1" type="button">' + ICONS.volSm + '<span>' + esc(speakBtnTxt) + '</span></button>'
          +   (movableOk ? ('<button class="ldsp-ic-act' + (swapOn ? " active" : "") + '" data-toggle-swap="1" type="button">' + ICONS.swapHoriz + '<span>' + (swapOn ? "还原" : "换位") + '</span></button>') : '')
          +   '<button class="ldsp-ic-act" data-send-speaking="1" type="button">' + ICONS.micSm + '<span>口语变体</span></button>'
          +   (skel.source !== "ai" && skel.source !== "zhAlign" ? '<button class="ldsp-ic-act" id="ldspSkelAiInline" type="button">' + ICONS.sparkSm + '<span>AI 精讲</span></button>' : (skel.source === "zhAlign" ? '<span class="ldsp-ic-src-tag">复用精读语序</span>' : ''))
          + '</div>'
          + '</div>';
      }

      var fbHtml = "";
      if (!isDone && state.scramStatus === "err") fbHtml = '<span>位置有误，点击细节可调整</span>';

      var zhBlockHtml = (!isDone && state.scramBlind && state.scramHintTier === 0)
        ? '<div class="ldsp-blind-cue">盲拼 · Tab 显中文</div>'
        : renderHookZhHtml(item.zh, activeZhSeg);

      el.innerHTML = '<div class="ldsp-micro"><span>' + esc(item.source) + '</span></div>'
        + zhBlockHtml
        + '<div class="ldsp-folio">' + folioHtml + '</div>'
        + hintNudgeHtml
        + (bankHtml ? '<div class="ldsp-hook-bank">' + bankHtml + '</div>' : '')
        + (fbHtml ? '<div class="ldsp-fb ' + state.scramStatus + '">' + fbHtml + '</div>' : '')
        + inspectCardHtml;
      state.scramShake = false;
      state.scramWrongPickIdx = -1;
      state.scramHostPulse = false;
      return;
    }

    var picked = state.scramPicked;
    var trayHtmlL = picked.length
      ? picked.map(function (shIdx, pos) {
          var cls = "ldsp-pill placed" + (state.scramStatus ? (" " + state.scramStatus) : "");
          return '<button class="' + cls + '" data-unpick="' + pos + '" type="button">' + esc(sh[shIdx].text) + '</button>';
        }).join("")
      : '<span class="ldsp-tray-ph">点选下方意群</span>';

    var bankHtmlL = sh.map(function (chunkObj, i) {
      var isUsed = picked.indexOf(i) !== -1;
      return '<button class="ldsp-pill' + (isUsed ? " used" : "") + '" data-pick="' + i + '" type="button">'
        + '<span class="ldsp-pill-k">' + (i + 1) + '</span><span>' + esc(chunkObj.text) + '</span>'
        + '</button>';
    }).join("");

    var fbHtmlL = "";
    if (state.scramStatus === "ok") fbHtmlL = ICONS.check + '<span>正确</span>';
    else if (state.scramStatus === "err") fbHtmlL = '<span>语序有误</span>';

    var fallbackNote = "";

    el.innerHTML = '<div class="ldsp-micro"><span>' + esc(item.source) + '</span>' + fallbackNote + '</div>'
      + (item.zh ? '<div class="ldsp-sent" style="font-size:clamp(24px,3vw,34px);">' + esc(item.zh) + '</div>' : '')
      + '<div class="ldsp-tray ' + state.scramStatus + '">' + trayHtmlL + '</div>'
      + '<div class="ldsp-bank">' + bankHtmlL + '</div>'
      + '<div class="ldsp-fb ' + state.scramStatus + '">' + fbHtmlL + '</div>';
  }

  function ldspLevenshtein(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = new Array(n + 1), cur = new Array(n + 1);
    for (var j = 0; j <= n; j++) prev[j] = j;
    for (var i = 1; i <= m; i++) {
      cur[0] = i;
      var ca = a.charCodeAt(i - 1);
      for (var k = 1; k <= n; k++) {
        var cost = (ca === b.charCodeAt(k - 1)) ? 0 : 1;
        cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + cost);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    return prev[n];
  }

  function renderWordDiff(userVal, ref, isEn) {
    if (!isEn) return '<span>参考译文：' + esc(ref) + '</span>';
    var cleanTok = function (t) { return String(t || "").toLowerCase().replace(/[^a-z0-9'-]/g, ""); };
    var uRaw = String(userVal || "").trim().split(/\s+/).filter(Boolean);
    var rRaw = String(ref || "").trim().split(/\s+/).filter(Boolean);
    var uNorm = uRaw.map(cleanTok);
    var rNorm = rRaw.map(cleanTok);
    var m = uNorm.length, n = rNorm.length;

    // Build LCS DP table
    var dp = new Array(m + 1);
    for (var i = 0; i <= m; i++) {
      dp[i] = new Array(n + 1);
      for (var j = 0; j <= n; j++) dp[i][j] = 0;
    }
    for (var i2 = m - 1; i2 >= 0; i2--) {
      for (var j2 = n - 1; j2 >= 0; j2--) {
        if (uNorm[i2] && uNorm[i2] === rNorm[j2]) dp[i2][j2] = dp[i2 + 1][j2 + 1] + 1;
        else dp[i2][j2] = dp[i2 + 1][j2] >= dp[i2][j2 + 1] ? dp[i2 + 1][j2] : dp[i2][j2 + 1];
      }
    }

    // Backtrack into ops: ok | extra | miss
    var ops = [];
    var ui = 0, ri = 0;
    while (ui < m && ri < n) {
      if (uNorm[ui] && uNorm[ui] === rNorm[ri]) {
        ops.push({ t: "ok", ref: rRaw[ri] });
        ui++; ri++;
      } else if (dp[ui + 1][ri] >= dp[ui][ri + 1]) {
        if (uNorm[ui]) ops.push({ t: "extra", usr: uRaw[ui], norm: uNorm[ui] });
        ui++;
      } else {
        ops.push({ t: "miss", ref: rRaw[ri], norm: rNorm[ri] });
        ri++;
      }
    }
    while (ui < m) { if (uNorm[ui]) ops.push({ t: "extra", usr: uRaw[ui], norm: uNorm[ui] }); ui++; }
    while (ri < n) { ops.push({ t: "miss", ref: rRaw[ri], norm: rNorm[ri] }); ri++; }

    // Pair adjacent extra + miss spans for spelling near-miss (Levenshtein <= 2)
    var outHtml = [];
    var idx = 0;
    while (idx < ops.length) {
      if (ops[idx].t === "ok") {
        outHtml.push('<span class="ldsp-diff-ok">' + esc(ops[idx].ref) + '</span>');
        idx++;
        continue;
      }
      var extras = [], misses = [];
      while (idx < ops.length && ops[idx].t !== "ok") {
        if (ops[idx].t === "extra") extras.push(ops[idx]);
        else misses.push(ops[idx]);
        idx++;
      }
      var usedExtra = Object.create(null);
      var usedMiss = Object.create(null);
      var typoPairs = Object.create(null); // missIdx -> extraObj
      for (var mi = 0; mi < misses.length; mi++) {
        var bestEi = -1, bestDist = 3;
        for (var ei = 0; ei < extras.length; ei++) {
          if (usedExtra[ei]) continue;
          var a = extras[ei].norm, b = misses[mi].norm;
          if (!a || !b) continue;
          var maxDist = (Math.max(a.length, b.length) <= 3) ? 1 : 2;
          var d = ldspLevenshtein(a, b);
          if (d >= 1 && d <= maxDist && d < bestDist) {
            bestDist = d;
            bestEi = ei;
          }
        }
        if (bestEi !== -1) {
          usedExtra[bestEi] = 1;
          usedMiss[mi] = 1;
          typoPairs[mi] = extras[bestEi];
        }
      }
      for (var ei2 = 0; ei2 < extras.length; ei2++) {
        if (!usedExtra[ei2]) {
          outHtml.push('<span class="ldsp-diff-extra" title="多写词">' + esc(extras[ei2].usr) + '</span>');
        }
      }
      for (var mi2 = 0; mi2 < misses.length; mi2++) {
        if (typoPairs[mi2]) {
          outHtml.push('<span class="ldsp-diff-typo" title="拼写偏差: ' + esc(typoPairs[mi2].usr) + ' → ' + esc(misses[mi2].ref) + '"><s>' + esc(typoPairs[mi2].usr) + '</s>→' + esc(misses[mi2].ref) + '</span>');
        } else {
          outHtml.push('<span class="ldsp-diff-miss" title="漏写词">' + esc(misses[mi2].ref) + '</span>');
        }
      }
    }
    return outHtml.join(" ");
  }

  function focusHiddenEngine() {
    if (state.modalMode || state.modeMenuOpen) return;
    var hid = document.getElementById("ldspHiddenInp");
    if (!hid) return;
    var sl = state.transSlots[state.transActiveSlot];
    hid.value = sl ? (sl.val || "") : "";
    hid.focus();
    try { hid.setSelectionRange(hid.value.length, hid.value.length); } catch (_) {}
  }

  function renderSlotInner(sl, isAct) {
    var val = String(sl.val || "");
    var target = String(sl.clean || "");
    var out = '&#8203;' + (sl.pre ? '<span>' + esc(sl.pre) + '</span>' : '');
    for (var ci = 0; ci < val.length; ci++) {
      var ok = ci < target.length && val.charAt(ci).toLowerCase() === target.charAt(ci).toLowerCase();
      out += '<span class="' + (ok ? "ldsp-ch-ok" : "ldsp-ch-bad") + '">' + esc(val.charAt(ci)) + '</span>';
    }
    if (isAct && !state.transSlotDone) out += '<span class="ldsp-caret"></span>';
    // Show remaining ghost hint letters without colliding with typed letters
    if (sl.hintText && sl.hintText.length > val.length) {
      var prefixMatches = !val || target.toLowerCase().indexOf(val.toLowerCase()) === 0;
      if (prefixMatches) {
        out += '<span class="ldsp-ch-ghost">' + esc(sl.hintText.slice(val.length)) + '</span>';
      }
    }
    return out;
  }

  function renderSlotArea(slots, activeIdx, inline) {
    var tag = inline ? "span" : "div";
    var html = '<' + tag + ' class="ldsp-wl-wrap' + (inline ? ' is-inline' : '') + '" id="ldspWlWrap">';
    for (var i = 0; i < slots.length; i++) {
      if (inline && i > 0) html += ' ';
      var sl = slots[i];
      if (sl.locked) {
        html += '<span class="ldsp-wl-slot done">' + esc(sl.pre + sl.clean) + '</span>'
          + (sl.punct ? '<span class="ldsp-wl-punct">' + esc(sl.punct) + '</span>' : '');
      } else {
        var isAct = i === activeIdx;
        var minCh = inline
          ? Math.max(2.2, Math.min(12, Math.max(sl.clean.length, (sl.val || "").length) * 0.62 + 0.6))
          : Math.max(2.6, Math.min(18, Math.max(sl.clean.length, (sl.val || "").length) * 0.72 + 1.2));
        var cls = "ldsp-wl-slot" + (isAct ? " active" : "") + (sl.err ? " err" : "");
        html += '<span class="' + cls + '" data-wl-slot="' + i + '" style="min-width:' + minCh.toFixed(1) + 'ch">'
          + renderSlotInner(sl, isAct)
          + '</span>'
          + (sl.punct ? '<span class="ldsp-wl-punct">' + esc(sl.punct) + '</span>' : '');
      }
    }
    html += '</' + tag + '>';
    return html;
  }

  function updateSlotDomInPlace() {
    var wrap = document.getElementById("ldspWlWrap");
    if (!wrap) return;
    var isInl = wrap.classList.contains("is-inline");
    wrap.outerHTML = renderSlotArea(state.transSlots, state.transActiveSlot, isInl);
  }

  function renderTransStage(el, item) {
    var isZh2En = state.transDir === "zh2en";
    var prompt = isZh2En ? (item.zh || item.en) : item.en;
    var ref = isZh2En ? item.en : (item.zh || "（该句暂无中文译文）");

    // Sub-view 1: Word-Lock mode OR Fix-Missed mode (both use locked-green + active-slot UI)
    if (isZh2En && (state.transInputMode === "wordlock" || state.transFixMode)) {
      if (!state.transSlots.length) initTransWordLock(item);
      var rem = 0;
      for (var ri = 0; ri < state.transSlots.length; ri++) { if (!state.transSlots[ri].locked) rem++; }
      var badge = state.transFixMode ? ('<span class="ldsp-chip active">补错处 · ' + rem + '</span>') : '';
      var fbHtml = state.transSlotDone
        ? '<div class="ldsp-fb ok">' + ICONS.check + ' <span>完成</span></div>'
        : '';

      el.innerHTML = '<div class="ldsp-micro">' + badge + '<span>' + esc(item.source) + '</span></div>'
        + '<div class="ldsp-sent" style="font-size:clamp(24px,3vw,32px);color:var(--ui-sub);font-weight:500;">' + esc(prompt) + '</div>'
        + renderSlotArea(state.transSlots, state.transActiveSlot)
        + fbHtml;

      if (!state.transSlotDone && state.transActiveSlot >= 0) {
        setTimeout(focusHiddenEngine, 0);
      }
      return;
    }

    // Sub-view 2: Free Back-Translation (keep text after check for in-place editing + one-click 只补错处)
    var hintText = "";
    if (state.hintLevel === 1) {
      hintText = "核心语块：" + item.chunkText;
    } else if (state.hintLevel === 2) {
      hintText = isZh2En
        ? item.en.split(/\s+/).map(function (w, idx) { return idx % 2 === 0 ? w : "___"; }).join(" ")
        : ref;
    } else if (state.hintLevel >= 3) {
      hintText = ref;
    }

    var revealHtml = "";
    if (state.transChecked) {
      var missed = isZh2En ? countMissedWords(state.transVal, item.en) : 0;
      revealHtml = '<div class="ldsp-reveal">'
        + '<div class="ldsp-diff">' + renderWordDiff(state.transVal, ref, isZh2En) + '</div>'
        + (isZh2En
          ? ('<div class="ldsp-fix-bar">'
              + (missed > 0
                ? '<button class="ldsp-btn primary" id="ldspFixMissedBtn" type="button" style="height:28px;font-size:12.5px;">补错处 (' + missed + ')</button>'
                : '<span class="ldsp-fb ok">' + ICONS.check + ' <span>完成</span></span>')
              + '</div>')
          : '')
        + '</div>';
    }

    el.innerHTML = '<div class="ldsp-micro">'
      + '<span>' + esc(item.source) + '</span>'
      + '</div>'
      + '<div class="ldsp-sent">' + esc(prompt) + '</div>'
      + '<div class="ldsp-ta" id="ldspTransTa" contenteditable="true" spellcheck="false" role="textbox" data-ph="' + (isZh2En ? "输入英文..." : "输入中文...") + '">' + esc(state.transVal) + '</div>'
      + (hintText ? '<div class="ldsp-zh" style="font-size:14.5px;color:var(--ui-accent);">' + esc(hintText) + '</div>' : '')
      + revealHtml;

    if (!state.modalMode && !state.modeMenuOpen) {
      setTimeout(function () {
        var t2 = document.getElementById("ldspTransTa");
        if (t2) {
          t2.focus();
          try {
            var r = document.createRange();
            r.selectNodeContents(t2);
            r.collapse(false);
            var sel = root.getSelection();
            sel.removeAllRanges();
            sel.addRange(r);
          } catch (_) {}
        }
      }, 10);
    }
  }

  // === Render Docked Bottom Bar ===
  function renderBotBar() {
    var bar = document.getElementById("ldspBot");
    if (!bar) return;
    var item = getCurrent();
    if (!item) { bar.innerHTML = ""; return; }

    var leftHtml = '<button class="ldsp-ibtn" id="ldspPrev" type="button" data-tip="上一句" data-kbd="←">' + ICONS.prev + '</button>'
      + '<button class="ldsp-ibtn" id="ldspPlay" type="button" data-tip="朗读整句" data-kbd="R / Alt+R">' + ICONS.volume + '</button>'
      + '<button class="ldsp-ibtn' + (state.loopOn ? " active" : "") + '" id="ldspLoop" type="button" data-tip="单句循环" data-kbd="L / Alt+L">' + ICONS.repeat + '</button>'
      + '<button class="ldsp-ibtn" id="ldspNext" type="button" data-tip="下一句" data-kbd="→">' + ICONS.next + '</button>';

    var centerHtml = "";
    if (state.mode === "chunk") {
      centerHtml = '<button class="ldsp-btn" id="ldspPeek" type="button" data-tip="渐进提示" data-kbd="Tab">' + ICONS.bulb + ' 提示</button>'
        + (state.chunkStatus === "ok"
          ? '<button class="ldsp-btn primary" id="ldspNextMain" type="button" data-tip="进入下一句" data-kbd="Enter">下一句</button>'
          : '<button class="ldsp-btn primary" id="ldspPrimary" type="button" data-tip="核对答案" data-kbd="Enter">核对</button>');
    } else if (state.mode === "scramble") {
      centerHtml = '<button class="ldsp-btn' + (state.scramBlind ? " active" : "") + '" id="ldspBlindScram" type="button" data-tip="盲拼">' + ICONS.eyeOff + ' 盲拼</button>'
        + '<button class="ldsp-btn" id="ldspResetScram" type="button">' + ICONS.rotateCcw + ' 重排</button>'
        + (state.scramStatus === "ok"
          ? '<button class="ldsp-btn primary" id="ldspNextMain" type="button" data-tip="进入下一句" data-kbd="Enter">下一句</button>'
          : '<button class="ldsp-btn" id="ldspPeek" type="button" data-tip="渐进提示" data-kbd="Tab">' + ICONS.bulb + ' 提示</button>');
    } else {
      var inSlots = state.transDir === "zh2en" && (state.transInputMode === "wordlock" || state.transFixMode);
      if (inSlots) {
        if (state.transSlotDone) {
          centerHtml = (state.transFixMode ? '<button class="ldsp-btn" id="ldspExitFixBtn" type="button">返回</button>' : '')
            + '<button class="ldsp-btn danger" data-srs="hard" type="button" data-tip="标记不熟" data-kbd="1">不熟</button>'
            + '<button class="ldsp-btn" data-srs="vague" type="button" data-tip="标记模糊" data-kbd="2">模糊</button>'
            + '<button class="ldsp-btn ok" data-srs="know" type="button" data-tip="标记熟练" data-kbd="3">' + ICONS.check + ' 熟练</button>';
        } else {
          centerHtml = (state.transFixMode ? '<button class="ldsp-btn" id="ldspExitFixBtn" type="button">返回</button>' : '')
            + '<button class="ldsp-btn" id="ldspPeek" type="button" data-tip="渐进提示" data-kbd="Tab">' + ICONS.bulb + ' 提示</button>'
            + '<button class="ldsp-btn primary" id="ldspPrimary" type="button" data-tip="核对答案" data-kbd="Enter">核对</button>';
        }
      } else if (state.transChecked) {
        centerHtml = '<button class="ldsp-btn" id="ldspPrimary" type="button" data-tip="核对答案" data-kbd="Enter">核对</button>'
          + '<button class="ldsp-btn danger" data-srs="hard" type="button" data-tip="标记不熟" data-kbd="1">不熟</button>'
          + '<button class="ldsp-btn" data-srs="vague" type="button" data-tip="标记模糊" data-kbd="2">模糊</button>'
          + '<button class="ldsp-btn ok" data-srs="know" type="button" data-tip="标记熟练" data-kbd="3">' + ICONS.check + ' 熟练</button>';
      } else {
        centerHtml = '<button class="ldsp-btn" id="ldspPeek" type="button" data-tip="渐进提示" data-kbd="Tab">' + ICONS.bulb + ' 提示</button>'
          + '<button class="ldsp-btn primary" id="ldspPrimary" type="button" data-tip="核对答案" data-kbd="Enter">核对</button>';
      }
    }

    var starBtn = '<button class="ldsp-ibtn' + (item.starred ? " amber" : "") + '" id="ldspStarBtn" type="button" data-tip="' + (item.starred ? "取消星标" : "星标收藏") + '" data-kbd="H">'
      + (item.starred ? ICONS.starFill : ICONS.star) + '</button>';

    bar.innerHTML = '<div class="ldsp-bot-grp left">' + leftHtml + '</div>'
      + '<div class="ldsp-bot-grp center">' + centerHtml + '</div>'
      + '<div class="ldsp-bot-grp right">' + starBtn + '</div>';
  }

  // === Render Right Drawer (Sentence-First) ===
  function renderDrawer() {
    var dr = document.getElementById("ldspDr");
    var body = document.getElementById("ldspDrBody");
    if (!dr || !body) return;
    dr.classList.toggle("collapsed", !state.rightOpen);
    var item = getCurrent();
    if (!item) { body.innerHTML = ""; return; }

    var b = bridge();
    var html = '';
    if (Array.isArray(item.chunkCandidates) && item.chunkCandidates.length > 1) {
      html += '<div><div class="ldsp-dr-sec">句内语块 (' + item.chunkCandidates.length + ')</div>';
      for (var ci2 = 0; ci2 < item.chunkCandidates.length; ci2++) {
        var cc = item.chunkCandidates[ci2];
        var isAct = ci2 === (item.chunkIdx || 0);
        html += '<button class="ldsp-dr-cand' + (isAct ? ' is-active' : '') + '" data-pick-cand="' + ci2 + '" type="button">'
          + '<div class="ldsp-dr-cand-top"><span>' + esc(cc.text) + '</span><span class="ldsp-dr-cand-tag">' + esc(cc.tag) + '</span></div>'
          + (cc.mean ? '<div class="ldsp-dr-cand-mean">' + esc(cc.mean) + '</div>' : '')
          + '</button>';
      }
      html += '</div>';
    } else {
      html += '<div><div class="ldsp-dr-sec">句内语块</div>'
        + '<div class="ldsp-dr-card">'
        + '<div class="ldsp-dr-main"><span>' + esc(item.chunkText) + '</span><span style="font-size:11.5px;font-weight:500;color:var(--ui-accent);white-space:nowrap;flex-shrink:0;">' + esc(item.chunkTag) + '</span></div>'
        + (item.chunkMean ? '<div class="ldsp-dr-sub" style="margin-top:4px;">' + esc(item.chunkMean) + '</div>' : '')
        + '</div></div>';
    }

    if (item.chunks && item.chunks.length) {
      html += '<div><div class="ldsp-dr-sec">要点</div>';
      for (var i = 0; i < Math.min(item.chunks.length, 4); i++) {
        var g = item.chunks[i];
        var t = (g && (g.title || g.name || g.label)) || "";
        var d = (g && (g.desc || g.note || g.explain)) || "";
        if (t || d) {
          html += '<div class="ldsp-dr-card" style="margin-bottom:6px;">'
            + (t ? '<div class="ldsp-dr-main">' + esc(t) + '</div>' : '')
            + (d ? '<div class="ldsp-dr-sub">' + esc(d) + '</div>' : '')
            + '</div>';
        }
      }
      html += '</div>';
    }

    html += '<div><div class="ldsp-dr-sec">出处与译文</div>'
      + '<div class="ldsp-dr-card">'
      + '<div class="ldsp-dr-main">' + esc(item.source) + '</div>'
      + (item.zh ? '<div class="ldsp-dr-sub">' + esc(item.zh) + '</div>' : '')
      + '</div></div>';

    if (item.yellowWord) {
      var rec = (b && typeof b.getWordRec === "function") ? b.getWordRec(item.yellowWord) : null;
      var ipa = rec && rec[2] ? rec[2] : "";
      var zh = rec && rec[3] ? rec[3] : "";
      html += '<div><div class="ldsp-dr-sec">句内标黄词</div>'
        + '<div class="ldsp-dr-card clickable" data-open-word="' + esc(item.yellowWord) + '">'
        + '<div class="ldsp-dr-main"><span>' + esc(item.yellowWord) + '</span>'
        + (ipa ? '<span style="font-family:monospace;font-size:11.5px;font-weight:400;color:var(--ui-dim);">' + esc(ipa) + '</span>' : '')
        + '</div>'
        + (zh ? '<div class="ldsp-dr-sub">' + esc(zh) + '</div>' : '<div class="ldsp-dr-sub">点击查看词条详解</div>')
        + '</div></div>';
    }

    if (state.mode === "scramble") {
      html += '<div><div class="ldsp-dr-sec">骨架拆解</div>'
        + '<button class="ldsp-btn" id="ldspSkelAiBtn" type="button" style="width:100%;justify-content:center;">AI 拆骨架</button>'
        + '</div>';
    }
    body.innerHTML = html;
  }

  function _spStripChunk(en) {
    var chunk = "";
    var clean = String(en || "").trim();
    var m1 = clean.match(/\*\*([^*]{2,80})\*\*/);
    if (m1) { chunk = m1[1].trim(); clean = clean.replace(/\*\*([^*]{2,80})\*\*/g, "$1"); }
    else {
      var m2 = clean.match(/\{\{([^}]{2,80})\}\}/);
      if (m2) { chunk = m2[1].trim(); clean = clean.replace(/\{\{([^}]{2,80})\}\}/g, "$1"); }
      else {
        var m3 = clean.match(/\[([A-Za-z][A-Za-z0-9'\s\-]{1,60})\]/);
        if (m3) { chunk = m3[1].trim(); clean = clean.replace(/\[([A-Za-z][A-Za-z0-9'\s\-]{1,60})\]/g, "$1"); }
      }
    }
    return { en: clean.replace(/\s+/g, " ").trim(), target: chunk };
  }

  function _spSplitCsv(line) {
    var out = [], cur = "", inQ = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }

  function parseMultiFormatSentences(rawText) {
    var txt = String(rawText || "").trim();
    if (!txt) return [];
    txt = txt.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/, "").replace(/\r?\n?```\s*$/, "").trim();
    var out = [];
    var seen = Object.create(null);
    var hasLat = function (s) { return /[A-Za-z]{2,}/.test(String(s || "")); };
    var hasCjk = function (s) { return /[\u4e00-\u9fff]/.test(String(s || "")); };

    function pushSent(enRaw, zhRaw, tgRaw) {
      var st = _spStripChunk(enRaw);
      var en = st.en;
      if (!en || !hasLat(en) || en.length < 4) return;
      var k = en.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ en: en, zh: String(zhRaw || "").trim(), target: String(tgRaw || st.target || "").trim() });
    }

    if (/^[\[\{]/.test(txt)) {
      try {
        var parsed = JSON.parse(txt);
        var arr = Array.isArray(parsed) ? parsed : (parsed.items || parsed.sentences || parsed.patterns || parsed.list || parsed.data || [parsed]);
        if (Array.isArray(arr)) {
          for (var ji = 0; ji < arr.length; ji++) {
            var it = arr[ji];
            if (typeof it === "string") { pushSent(it, "", ""); continue; }
            if (!it || typeof it !== "object") continue;
            var en = it.en || it.english || it.sentence || it.shadowPlain || it.shadow || it.text || it.orig || "";
            var zh = it.zh || it.chinese || it.cn || it.meaning || it.translation || it.trans || "";
            var tg = it.target || it.chunk || it.pattern || it.phrase || it.cloze || "";
            pushSent(en, zh, tg);
          }
          if (out.length) return out;
        }
      } catch (_) {}
    }

    var rawLines = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var lines = [];
    for (var li = 0; li < rawLines.length; li++) {
      var l = rawLines[li];
      if (/^\|?[\s:\-|\+]+\|?$/.test(l) && l.indexOf("-") !== -1) continue;
      lines.push(l);
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.indexOf("|") !== -1) {
        var trimmed = line.replace(/^\|/, "").replace(/\|$/, "");
        var cols = trimmed.split(/\|\|?/).map(function (c) { return c.trim(); }).filter(function (c, idx) { return c !== "" || idx < 2; });
        if (cols.length >= 2) {
          if (/^(en|english|英文|原句|句子|sentence|#|序号)$/i.test(cols[0]) && /^(zh|chinese|中文|译文|翻译|meaning|英文|english)$/i.test(cols[1])) continue;
          if (/^(#|序号)$/.test(cols[0]) && cols.length >= 3) cols.shift();
          if (!hasLat(cols[0]) && hasLat(cols[1])) pushSent(cols[1], cols[0], cols[2] || "");
          else pushSent(cols[0], cols[1], cols[2] || "");
          continue;
        }
      }
      if (line.indexOf("\t") !== -1) {
        var tcols = line.split("\t").map(function (c) { return c.trim(); });
        if (/^(en|english|英文|原句)$/i.test(tcols[0])) continue;
        if (!hasLat(tcols[0]) && hasLat(tcols[1])) pushSent(tcols[1], tcols[0], tcols[2] || "");
        else pushSent(tcols[0], tcols[1] || "", tcols[2] || "");
        continue;
      }
      if (line.indexOf(",") !== -1 && hasCjk(line)) {
        var ccols = _spSplitCsv(line);
        if (ccols.length >= 2) {
          if (/^(en|english|英文)$/i.test(ccols[0])) continue;
          if (hasLat(ccols[0]) && hasCjk(ccols[1])) { pushSent(ccols[0], ccols[1], ccols[2] || ""); continue; }
          if (hasCjk(ccols[0]) && hasLat(ccols[1])) { pushSent(ccols[1], ccols[0], ccols[2] || ""); continue; }
        }
      }
      var cleanLine = line.replace(/^(?:\d+[\.\)、\)]\s*|[-*•·]\s+)/, "").trim();
      if (!cleanLine) continue;
      var inlineM = cleanLine.match(/^([A-Za-z][^—–\u4e00-\u9fff]{3,}?)\s*(?:—|–|\s+-\s+)\s*([\u4e00-\u9fff].+)$/);
      if (inlineM) { pushSent(inlineM[1], inlineM[2], ""); continue; }
      var parenM = cleanLine.match(/^([A-Za-z][^\u4e00-\u9fff]{3,}?)\s*[（(]([\u4e00-\u9fff][^）)]+)[）)]$/);
      if (parenM) { pushSent(parenM[1], parenM[2], ""); continue; }
      if (hasLat(cleanLine) && !hasCjk(cleanLine)) {
        var nextLine = (i + 1 < lines.length) ? lines[i + 1].replace(/^(?:\d+[\.\)、\)]\s*|[-*•·]\s+)/, "").trim() : "";
        if (nextLine && hasCjk(nextLine) && !hasLat(nextLine.replace(/[A-Za-z0-9]{1,3}/g, ""))) {
          pushSent(cleanLine, nextLine, "");
          i++;
        } else {
          pushSent(cleanLine, "", "");
        }
      }
    }
    return out;
  }

  async function aiCleanSentenceRaw(rawText) {
    var cfg = null;
    try { cfg = JSON.parse(localStorage.getItem("vocab_ai_cfg_v1") || "null"); } catch (_) {}
    var hasKey = cfg && cfg.apiKey && cfg.apiKey.trim().length > 6;
    if (!hasKey) throw new Error("请先在顶部设置中配置 AI API Key，或直接使用免 API 多格式批量粘贴");
    var endpoint = ((cfg.baseUrl || cfg.endpoint || cfg.url) || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    if (endpoint.indexOf("/chat/completions") === -1) endpoint += "/chat/completions";
    var model = cfg.model || "deepseek-chat";
    var resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.apiKey.trim() },
      body: JSON.stringify({
        model: model,
        temperature: 0.2,
        messages: [
          { role: "system", content: '你是英语句子素材清洗助手。请将用户输入整理为纯 JSON 数组（不要解释文字），每项格式：{"en":"完整英文原句","zh":"自然中文译文","target":"建议挖空的核心语块或搭配"}。' },
          { role: "user", content: String(rawText || "").slice(0, 6000) }
        ]
      })
    });
    if (!resp.ok) throw new Error("API 请求失败 (" + resp.status + ")");
    var data = await resp.json();
    return (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "").trim();
  }

  function getSkelTargetItems(scope) {
    var cur = getCurrent();
    if (scope !== "batch") return cur ? [cur] : [];
    var cache = loadSkelCache();
    var out = [];
    for (var i = 0; i < state.queue.length && out.length < 20; i++) {
      var it = state.queue[i];
      if (!it || !it.en) continue;
      if (!cache[skelCacheKey(it.en)]) out.push(it);
    }
    if (!out.length && cur) out.push(cur);
    return out;
  }

  function buildSkelPrompt(items) {
    var list = items.map(function (it, idx) {
      return (idx + 1) + ". " + it.en + (it.zh ? (" // " + it.zh) : "");
    }).join("\n");
    return [
      "按规范英语语法将每句拆为2~5个无损意群(chunks空格拼接须与原句一字不差)，标唯一主干coreIdx(0-based)。仅输出纯JSON数组：",
      '[{"en":"","coreIdx":0,"chunks":[{"text":"","form":"主句主干/限制性定语从句/介词短语/现在分词短语等","rel":"≤6字","kind":"core|noun|clause","host":"先行词或整句","zhSeg":"对应中文(多段用|)","fn":"句法作用≤20字","posWhy":"位置与移位≤20字","pattern":"标准句法式如NP+which+VP","tip":"可选要点"}]}]',
      list
    ].join("\n");
  }

  function applySkelJsonText(rawText) {
    var txt = String(rawText || "").trim();
    if (!txt) return { ok: 0, fail: 0, err: "请先粘贴 JSON 内容" };
    txt = txt.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/, "").replace(/\r?\n?```\s*$/, "").trim();
    var m = txt.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (m) txt = m[1];
    var parsed;
    try { parsed = JSON.parse(txt); } catch (_) { return { ok: 0, fail: 0, err: "JSON 格式解析失败，请检查括号与引号" }; }
    var arr = Array.isArray(parsed) ? parsed : (parsed.items || parsed.sentences || parsed.list || [parsed]);
    if (!Array.isArray(arr) || !arr.length) return { ok: 0, fail: 0, err: "未找到有效数组" };

    var cache = loadSkelCache();
    var cur = getCurrent();
    var okCnt = 0, failCnt = 0;
    for (var i = 0; i < arr.length; i++) {
      var row = arr[i];
      if (!row || typeof row !== "object") { failCnt++; continue; }
      var origEn = String(row.en || row.sentence || "").trim();
      if (!origEn && arr.length === 1 && cur) origEn = cur.en;
      var v = validateSkeleton(origEn, row.chunks, row.coreIdx);
      if (!v) { failCnt++; continue; }
      cache[skelCacheKey(origEn)] = {
        chunks: v.chunks,
        coreIdx: v.coreIdx,
        tip: String(row.tip || "").trim().slice(0, 48),
        source: "ai"
      };
      okCnt++;
    }
    if (okCnt > 0) saveSkelCache(cache);
    return { ok: okCnt, fail: failCnt, err: okCnt ? "" : "全部条目未通过字符级无损校验（AI 可能改动或漏掉了原句词汇）" };
  }

  async function runSkelAiApi(items) {
    var cfg = null;
    try { cfg = JSON.parse(localStorage.getItem("vocab_ai_cfg_v1") || "null"); } catch (_) {}
    var hasKey = cfg && cfg.apiKey && cfg.apiKey.trim().length > 6;
    if (!hasKey) throw new Error("未配置 AI API Key，可直接点击「复制提示词」去任意 AI 跑完后贴回 JSON");
    var endpoint = ((cfg.baseUrl || cfg.endpoint || cfg.url) || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    if (endpoint.indexOf("/chat/completions") === -1) endpoint += "/chat/completions";
    var model = cfg.model || "deepseek-chat";
    var resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.apiKey.trim() },
      body: JSON.stringify({
        model: model,
        temperature: 0.1,
        messages: [
          { role: "system", content: "你是严格的英语句法意群拆解器，只输出合法 JSON 数组，严禁改动原句任何单词或标点。" },
          { role: "user", content: buildSkelPrompt(items) }
        ]
      })
    });
    if (!resp.ok) throw new Error("API 请求失败 (" + resp.status + ")");
    var data = await resp.json();
    return (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "").trim();
  }

  function renderModal() {
    var slot = document.getElementById("ldspModalSlot");
    if (!slot) return;
    if (state.modalMode === "skel_ai") {
      var curIt = getCurrent();
      var targets = getSkelTargetItems(state.skelAiScope);
      var cacheNow = loadSkelCache();
      var hasCurCache = !!(curIt && cacheNow[skelCacheKey(curIt.en)]);
      var unparsedCnt = 0;
      for (var qk = 0; qk < state.queue.length; qk++) {
        if (state.queue[qk] && !cacheNow[skelCacheKey(state.queue[qk].en)]) unparsedCnt++;
      }
      slot.innerHTML = '<div class="ldsp-modal-mask" id="ldspModalMask">'
        + '<div class="ldsp-modal wide" role="dialog" aria-modal="true" aria-label="AI 拆解句子骨架">'
        +   '<div class="ldsp-modal-head"><span>AI 拆骨架</span><button class="ldsp-ibtn" id="ldspModalClose" type="button">' + ICONS.x + '</button></div>'
        +   '<div class="ldsp-mtabs">'
        +     '<button class="ldsp-mtab' + (state.skelAiScope === "cur" ? " active" : "") + '" data-skel-scope="cur" type="button">当前句</button>'
        +     '<button class="ldsp-mtab' + (state.skelAiScope === "batch" ? " active" : "") + '" data-skel-scope="batch" type="button">批量 (' + Math.min(unparsedCnt, 20) + ')</button>'
        +   '</div>'
        +   '<div class="ldsp-modal-body">'
        +     '<div class="ldsp-imp-bar">'
        +       '<span class="ldsp-imp-cnt">' + targets.length + ' 句</span>'
        +       '<div style="display:flex;gap:6px;flex-wrap:wrap;">'
        +         (hasCurCache ? '<button class="ldsp-btn" id="ldspSkelClearCur" type="button">还原</button>' : '')
        +         '<button class="ldsp-btn" id="ldspSkelCopyPrompt" type="button">复制提示词</button>'
        +         '<button class="ldsp-btn primary" id="ldspSkelRunApi" type="button"' + (state.skelAiBusy ? " disabled" : "") + '>' + (state.skelAiBusy ? "拆解中…" : "API 拆解") + '</button>'
        +       '</div>'
        +     '</div>'
        +     '<textarea class="ldsp-field" id="ldspSkelJsonPaste" rows="6" placeholder="粘贴 JSON…">' + esc(state.skelAiPaste || "") + '</textarea>'
        +     (state.skelAiInfo ? '<div class="ldsp-imp-hint" style="color:var(--ui-ok,#15803d);">' + esc(state.skelAiInfo) + '</div>' : '')
        +     (state.skelAiErr ? '<div class="ldsp-imp-hint" style="color:var(--ui-danger,#dc2626);">' + esc(state.skelAiErr) + '</div>' : '')
        +   '</div>'
        +   '<div class="ldsp-modal-foot">'
        +     '<button class="ldsp-btn" id="ldspModalCancel" type="button">关闭</button>'
        +     '<button class="ldsp-btn primary" id="ldspSkelApplyJson" type="button">应用校验</button>'
        +   '</div>'
        + '</div></div>';
      return;
    }
    if (state.modalMode !== "add_sent") { slot.innerHTML = ""; return; }
    var tab = (state.addTab === "listen") ? "listen" : "batch";
    var bodyHtml = "";
    var footHtml = "";

    if (tab === "batch") {
      var rawTxt = state.addRaw || "";
      var cnt = parseMultiFormatSentences(rawTxt).length;
      bodyHtml =
        '<input class="ldsp-field" id="ldspFolderInput" type="text" value="' + esc(state.addFolder || "自定义句集") + '" placeholder="分组文件夹名（默认：自定义句集）" />'
        + '<textarea class="ldsp-field" id="ldspBatchRaw" rows="8" placeholder="单条或批量均可直接粘贴（免 API 自动识别）：&#10;1) 单条/多条双行：一行英文 + 一行中文（或仅填一行英文，支持 **语块** 标记）&#10;2) 竖线/Tab/CSV：英文原句 | 中文译文 | 挖空语块(可选)&#10;3) Markdown 表格：| 英文 | 中文 | 语块 |&#10;4) JSON 数组：[{&quot;en&quot;:&quot;...&quot;,&quot;zh&quot;:&quot;...&quot;,&quot;target&quot;:&quot;...&quot;}]">' + esc(rawTxt) + '</textarea>'
        + '<div class="ldsp-imp-bar">'
        +   '<span class="ldsp-imp-cnt" id="ldspBatchCnt">' + (cnt ? ("已自动识别 " + cnt + " 句") : "粘贴后自动识别句数") + '</span>'
        +   '<button class="ldsp-btn" id="ldspAiCleanBtn" type="button"' + (state.addCleaning ? " disabled" : "") + '>' + (state.addCleaning ? "AI 清洗中…" : "AI 清洗整理") + '</button>'
        + '</div>'
        + (state.addErr ? '<div class="ldsp-imp-hint" style="color:var(--ui-danger,#dc2626);">' + esc(state.addErr) + '</div>' : '');
      footHtml =
        '<button class="ldsp-btn" id="ldspModalCancel" type="button">取消</button>'
        + '<button class="ldsp-btn primary" id="ldspModalSaveBatch" type="button">' + (cnt === 1 ? "加入 1 句" : (cnt > 1 ? ("加入 " + cnt + " 句") : "加入句子")) + '</button>';
    } else if (tab === "listen") {
      var mats = Array.isArray(state.listenMaterials) ? state.listenMaterials : [];
      var selId = state.listenId || (mats[0] ? mats[0].id : "");
      var curMat = mats.find(function (x) { return x.id === selId; }) || mats[0] || null;
      var q = String(state.listenQuery || "").trim().toLowerCase();
      var chk = state.listenChecked || {};
      var segRows = "", selCnt = 0;
      if (curMat) {
        for (var si = 0; si < curMat.segments.length; si++) {
          var sg = curMat.segments[si];
          if (q && sg.en.toLowerCase().indexOf(q) === -1 && (sg.zh || "").toLowerCase().indexOf(q) === -1) continue;
          var isC = chk[si] !== false;
          if (isC) selCnt++;
          segRows += '<label class="ldsp-ls-row">'
            + '<input type="checkbox" data-ldsp-ls-chk="' + si + '"' + (isC ? " checked" : "") + ' />'
            + '<div><div class="ldsp-ls-en">' + esc(sg.en) + '</div>' + (sg.zh ? '<div class="ldsp-ls-zh">' + esc(sg.zh) + '</div>' : '') + '</div>'
            + '</label>';
        }
      }
      var matOpts = mats.length
        ? mats.map(function (mt) { return '<option value="' + esc(mt.id) + '"' + (mt.id === selId ? " selected" : "") + '>' + esc(mt.title) + ' (' + mt.count + ' 句)</option>'; }).join("")
        : '<option value="">暂无精听材料（请先在「精听」页导入带字幕音视频）</option>';
      bodyHtml =
        '<select class="ldsp-field" id="ldspListenSel">' + matOpts + '</select>'
        + '<input class="ldsp-field" id="ldspFolderInput" type="text" value="' + esc(state.addFolder || (curMat ? ("精听 · " + curMat.title) : "精听导入")) + '" placeholder="导入后的分组名" />'
        + (state.listenLoading
          ? '<div class="ldsp-imp-hint">正在读取精听字幕库…</div>'
          : (curMat
            ? '<div class="ldsp-imp-bar">'
              + '<input class="ldsp-field" id="ldspListenSearch" type="text" value="' + esc(state.listenQuery || "") + '" placeholder="筛选句子…" style="flex:1;min-width:140px;height:30px;padding:0 9px;" />'
              + '<div style="display:flex;gap:6px;"><button class="ldsp-btn" type="button" data-ldsp-ls-bulk="all" style="height:28px;padding:0 9px;">全选</button><button class="ldsp-btn" type="button" data-ldsp-ls-bulk="none" style="height:28px;padding:0 9px;">清空</button></div>'
              + '</div>'
              + '<div class="ldsp-ls-list">' + (segRows || '<div class="ldsp-imp-hint" style="padding:12px;text-align:center;">无匹配句子</div>') + '</div>'
              + '<div class="ldsp-imp-cnt">已选 ' + selCnt + ' / ' + curMat.segments.length + ' 句</div>'
            : '<div class="ldsp-imp-hint">还没有检测到精听字幕。请先在顶部「精听」页导入音视频字幕，回来即可一键导入。</div>'));
      footHtml =
        '<button class="ldsp-btn" id="ldspModalCancel" type="button">取消</button>'
        + '<button class="ldsp-btn primary" id="ldspModalSaveListen" type="button"' + (!selCnt ? " disabled" : "") + '>导入选中 (' + selCnt + ')</button>';
    } else {
      bodyHtml =
        '<input class="ldsp-field" id="ldspFolderInput" type="text" value="' + esc(state.addFolder || "自定义句集") + '" placeholder="分组文件夹名（默认：自定义句集）" />'
        + '<textarea class="ldsp-field" id="ldspNewEn" rows="3" placeholder="英文原句（必填，可用 **语块** 标记挖空）"></textarea>'
        + '<textarea class="ldsp-field" id="ldspNewZh" rows="2" placeholder="中文译文（选填）"></textarea>'
        + '<input class="ldsp-field" id="ldspNewTarget" type="text" placeholder="指定挖空语块（留空自动识别词组/介词搭配）" />';
      footHtml =
        '<button class="ldsp-btn" id="ldspModalCancel" type="button">取消</button>'
        + '<button class="ldsp-btn primary" id="ldspModalSave" type="button">保存</button>';
    }

    slot.innerHTML = '<div class="ldsp-modal-mask" id="ldspModalMask">'
      + '<div class="ldsp-modal wide" role="dialog" aria-label="添加与导入句子">'
      + '<div class="ldsp-modal-head"><span>添加与导入句子</span><button class="ldsp-ibtn" id="ldspModalClose" type="button">' + ICONS.x + '</button></div>'
      + '<div class="ldsp-mtabs">'
      +   '<button class="ldsp-mtab' + (tab === "batch" ? " active" : "") + '" type="button" data-ldsp-add-tab="batch">粘贴导入（单条/批量）</button>'
      +   '<button class="ldsp-mtab' + (tab === "listen" ? " active" : "") + '" type="button" data-ldsp-add-tab="listen">从精听导入</button>'
      + '</div>'
      + '<div class="ldsp-modal-body">' + bodyHtml + '</div>'
      + '<div class="ldsp-modal-foot">' + footHtml + '</div>'
      + '</div></div>';
  }

  function renderAll() {
    syncHostChrome();
    renderSidebar();
    renderStage();
    renderBotBar();
    renderDrawer();
    renderModal();
  }

  // === Actions & Full-Mode SRS Write-Back ===
  function commitSrsSilent(item, rating) {
    var b = bridge();
    if (b && typeof b.rateSrs === "function" && item) {
      b.rateSrs(item.en, rating);
      item.isDue = (rating !== "know");
    }
    if (item && item.en) {
      if (rating === "hard" || rating === "vague") recordWeakSyntax(item.en, "error");
      else if (rating === "know") recordWeakSyntax(item.en, "pass");
    }
  }

  function normalizeChunk(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, " ").replace(/[’‘]/g, "'").trim();
  }

  function handlePrimary() {
    var item = getCurrent();
    if (!item) return;
    if (state.mode === "chunk") {
      if (state.transSlotDone || state.chunkStatus === "ok") {
        step(1);
        return;
      }
      validateTransSlot(state.transActiveSlot);
    } else if (state.mode === "trans") {
      if (state.transDir === "zh2en" && (state.transInputMode === "wordlock" || state.transFixMode)) {
        validateTransSlot(state.transActiveSlot);
        return;
      }
      var ta = document.getElementById("ldspTransTa");
      if (ta) state.transVal = (ta.textContent || "").replace(/\u00a0/g, " ");
      state.transChecked = true;
      speakText(item.en);
      renderStage();
      renderBotBar();
    }
  }

  function lockSlotAndAdvance(idx) {
    var sl = state.transSlots[idx];
    if (!sl) return;
    sl.locked = true;
    sl.err = false;
    sl.val = sl.clean;
    sl.hintText = "";
    var nextIdx = -1;
    for (var i = idx + 1; i < state.transSlots.length; i++) {
      if (!state.transSlots[i].locked) { nextIdx = i; break; }
    }
    if (nextIdx === -1) nextIdx = firstUnlockedSlot(state.transSlots);
    state.transActiveSlot = nextIdx;
    state.transSlotDone = (nextIdx === -1);
    var hid = document.getElementById("ldspHiddenInp");
    if (hid) hid.value = nextIdx >= 0 ? (state.transSlots[nextIdx].val || "") : "";
    if (state.transSlotDone) {
      var it = getCurrent();
      if (state.mode === "chunk") {
        state.chunkStatus = "ok";
        if (it) {
          speakText(it.en);
          commitSrsSilent(it, state.chunkHadAssist ? "vague" : "know");
        }
        renderStage();
        renderBotBar();
        renderSidebar();
      } else {
        if (it) speakText(it.en);
        renderStage();
        renderBotBar();
      }
    } else {
      updateSlotDomInPlace();
      if (state.transFixMode) {
        var rem = 0;
        for (var r = 0; r < state.transSlots.length; r++) if (!state.transSlots[r].locked) rem++;
        var chip = document.querySelector(".ldsp-micro .ldsp-chip.active");
        if (chip) chip.textContent = "补错处 · " + rem;
      }
    }
  }

  function validateTransSlot(idx) {
    if (idx < 0 || idx >= state.transSlots.length) return;
    var sl = state.transSlots[idx];
    if (!sl || sl.locked) return;
    var normVal = normalizeChunk(sl.val);
    var normTarget = normalizeChunk(sl.clean);
    if (normVal === normTarget) {
      lockSlotAndAdvance(idx);
    } else {
      sl.err = true;
      if (state.mode === "chunk") state.chunkHadAssist = true;
      updateSlotDomInPlace();
    }
  }

  function handlePeek() {
    var item = getCurrent();
    if (!item) return;
    if (state.mode === "chunk") {
      state.chunkHadAssist = true;
      var csl = state.transSlots[state.transActiveSlot];
      if (csl && !csl.locked) {
        var ct = csl.clean;
        var clen = ct.length;
        csl.hintStep = (csl.hintStep || 0) + 1;
        csl.err = false;
        var cFull = false;
        if (clen <= 3) {
          if (csl.hintStep === 1) { csl.val = ""; csl.hintText = ct.slice(0, 1); }
          else { cFull = true; }
        } else if (clen <= 6) {
          if (csl.hintStep === 1) { csl.val = ""; csl.hintText = ct.slice(0, 2); }
          else { cFull = true; }
        } else {
          if (csl.hintStep === 1) { csl.val = ""; csl.hintText = ct.slice(0, 2); }
          else if (csl.hintStep === 2) { csl.val = ""; csl.hintText = ct.slice(0, Math.ceil(clen / 2)); }
          else { cFull = true; }
        }
        if (cFull) {
          lockSlotAndAdvance(state.transActiveSlot);
        } else {
          var chid = document.getElementById("ldspHiddenInp");
          if (chid) chid.value = csl.val;
          updateSlotDomInPlace();
          focusHiddenEngine();
        }
      }
    } else if (state.mode === "scramble") {
      state.scramHadErr = true;
      if (state.scramStyle === "backbone" && state.scramSkel && state.scramStatus !== "ok") {
        var tgtOrig = (state.scramPhase === "core") ? state.scramSkel.coreIdx : state.scramActiveSlot;
        if (tgtOrig >= 0) {
          if (state.scramHintTier < 2) {
            state.scramHintTier++;
            renderStage();
          } else {
            state.scramHintTier = 0;
            for (var si = 0; si < state.scramShuffled.length; si++) {
              if (state.scramShuffled[si].origIdx === tgtOrig && state.scramSlots.indexOf(si) === -1) {
                pickScrambleChunk(si);
                break;
              }
            }
          }
        }
      } else {
        var nextOrig = state.scramPicked.length;
        for (var i = 0; i < state.scramShuffled.length; i++) {
          if (state.scramShuffled[i].origIdx === nextOrig && state.scramPicked.indexOf(i) === -1) {
            pickScrambleChunk(i);
            break;
          }
        }
      }
    } else {
      if (state.transDir === "zh2en" && (state.transInputMode === "wordlock" || state.transFixMode)) {
        var sl = state.transSlots[state.transActiveSlot];
        if (sl && !sl.locked) {
          var target = sl.clean;
          var len = target.length;
          sl.hintStep = (sl.hintStep || 0) + 1;
          sl.err = false;
          var fullReveal = false;
          if (len <= 3) {
            if (sl.hintStep === 1) { sl.val = ""; sl.hintText = target.slice(0, 1); }
            else { fullReveal = true; }
          } else if (len <= 6) {
            if (sl.hintStep === 1) { sl.val = ""; sl.hintText = target.slice(0, 2); }
            else { fullReveal = true; }
          } else {
            if (sl.hintStep === 1) { sl.val = ""; sl.hintText = target.slice(0, 2); }
            else if (sl.hintStep === 2) { sl.val = ""; sl.hintText = target.slice(0, Math.ceil(len / 2)); }
            else { fullReveal = true; }
          }
          if (fullReveal) {
            lockSlotAndAdvance(state.transActiveSlot);
          } else {
            var hid = document.getElementById("ldspHiddenInp");
            if (hid) hid.value = sl.val;
            updateSlotDomInPlace();
            focusHiddenEngine();
          }
        }
        return;
      }
      state.hintLevel = Math.min(3, state.hintLevel + 1);
      renderStage();
    }
  }

  function pickScrambleChunk(shIdx) {
    if (state.scramStatus === "ok") return;
    var sh = state.scramShuffled;
    if (!sh[shIdx]) return;

    if (state.scramStyle === "backbone" && state.scramSkel) {
      var skel = state.scramSkel;
      if (state.scramSlots.indexOf(shIdx) !== -1) return;
      state.scramFeedbackMsg = "";
      state.scramShake = false;

      if (state.scramPhase === "core") {
        if (sh[shIdx].origIdx === skel.coreIdx) {
          state.scramSlots[skel.coreIdx] = shIdx;
          state.scramPhase = "details";
          state.scramHintTier = 0;
          state.scramLastPlacedSlot = skel.coreIdx;
          state.scramActiveSlot = nextEmptySkelSlot(state.scramSlots, 0);
          state.scramStatus = "";
        } else {
          var lbl = sh[shIdx].label;
          state.scramFeedbackMsg = (lbl && lbl !== "细节" && lbl !== "前置" && lbl !== "主干")
            ? ("先选主干（" + lbl + "后填）")
            : "先选主干";
          state.scramShake = true;
          state.scramWrongPickIdx = shIdx;
          state.scramHadErr = true;
        }
        renderStage();
        renderBotBar();
        return;
      }

      // Stage 2: place detail into active empty slot
      var slotPos = (state.scramActiveSlot >= 0 && state.scramSlots[state.scramActiveSlot] === -1)
        ? state.scramActiveSlot
        : nextEmptySkelSlot(state.scramSlots, 0);
      if (slotPos === -1) return;
      state.scramSlots[slotPos] = shIdx;
      state.scramHostPulse = (sh[shIdx].origIdx === slotPos);
      state.scramLastPlacedSlot = slotPos;
      state.scramHintTier = 0;
      state.scramActiveSlot = nextEmptySkelSlot(state.scramSlots, slotPos + 1);
      state.scramStatus = "";

      if (state.scramSlots.indexOf(-1) === -1) {
        var itemB = getCurrent();
        var assembledB = state.scramSlots.map(function (i) { return sh[i].text; }).join(" ");
        var okB = normSkelCompare(assembledB) === normSkelCompare(itemB.en);
        state.scramStatus = okB ? "ok" : "err";
        if (okB) {
          state.scramInspectSlot = (skel.coreIdx === 0 && skel.chunks.length > 1) ? 1 : 0;
          speakText(itemB.en);
          commitSrsSilent(itemB, state.scramHadErr ? "vague" : "know");
          renderSidebar();
        } else {
          state.scramHadErr = true;
        }
      }
      renderStage();
      renderBotBar();
      return;
    }

    if (state.scramPicked.indexOf(shIdx) !== -1) return;
    state.scramPicked.push(shIdx);
    state.scramStatus = "";

    if (state.scramPicked.length === state.scramShuffled.length) {
      var item = getCurrent();
      var assembled = state.scramPicked.map(function (i) { return state.scramShuffled[i].text; }).join(" ");
      var ok = normalizeChunk(assembled) === normalizeChunk(item.en);
      state.scramStatus = ok ? "ok" : "err";
      if (ok) {
        speakText(item.en);
        commitSrsSilent(item, state.scramHadErr ? "vague" : "know");
        renderSidebar();
      } else {
        state.scramHadErr = true;
      }
    }
    renderStage();
    renderBotBar();
  }

  function unpickScrambleSlot(slotPos) {
    if (state.scramStatus === "ok" || !state.scramSkel) return;
    if (slotPos === state.scramSkel.coreIdx) return;
    if (state.scramSlots[slotPos] === -1) return;
    state.scramSlots[slotPos] = -1;
    state.scramActiveSlot = slotPos;
    state.scramStatus = "";
    state.scramFeedbackMsg = "";
    renderStage();
    renderBotBar();
  }

  function unpickScrambleAt(pos) {
    if (state.scramStatus === "ok") return;
    state.scramPicked.splice(pos, 1);
    state.scramStatus = "";
    renderStage();
    renderBotBar();
  }

  function clearCurrentYellow() {
    var item = getCurrent();
    if (!item || !item.yellowWord) return;
    var b = bridge();
    if (b && typeof b.clearWordYellow === "function") {
      b.clearWordYellow(item.yellowWord);
      toast("已消黄：" + item.yellowWord);
      refreshYellowFlags();
      rebuildQueue();
      resetTransient();
      renderAll();
    }
  }

  var STAR_LS_KEY = "ld_sent_stars_v1";
  function loadLocalStars() {
    try {
      var raw = localStorage.getItem(STAR_LS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === "object" && !Array.isArray(obj)) ? obj : {};
    } catch (_) { return {}; }
  }
  function saveLocalStars(map) {
    try { localStorage.setItem(STAR_LS_KEY, JSON.stringify(map || {})); } catch (_) {}
  }

  function toggleCurrentStar() {
    var item = getCurrent();
    if (!item) return;
    var b = bridge();
    if (b && typeof b.toggleStar === "function") {
      item.starred = !!b.toggleStar(item.en);
    } else {
      var sMap = loadLocalStars();
      var k = String(item.en || "").trim().toLowerCase();
      if (sMap[k]) { delete sMap[k]; item.starred = false; }
      else { sMap[k] = 1; item.starred = true; }
      saveLocalStars(sMap);
    }
    if (state.scope === "star") {
      rebuildQueue();
      if (state.idx >= state.queue.length) state.idx = Math.max(0, state.queue.length - 1);
      resetTransient();
      renderAll();
    } else {
      renderSidebar();
      renderBotBar();
    }
  }

  function rateCurrentSrs(rating) {
    var item = getCurrent();
    if (!item) return;
    commitSrsSilent(item, rating);
    step(1);
  }

  // === Mount & Event Wiring ===
  function mount() {
    injectStyle();
    var host = document.getElementById("studyStage");
    if (!host) return;
    host.innerHTML = '<div class="ldsp-root" id="ldspRoot">'
      + '<aside class="ldsp-sb" id="ldspSb">'
      +   '<div class="ldsp-sb-head">'
      +     '<span class="ldsp-sb-title">句子目录</span>'
      +     '<div class="ldsp-sb-acts">'
      +       '<button class="ldsp-sb-add" id="ldspAddBtn" type="button" data-tip="添加自定义句子">' + ICONS.plus + ' 句子</button>'
      +       '<button class="ldsp-ibtn" id="ldspCloseLeft" type="button" data-tip="收起目录">' + ICONS.panelLeft + '</button>'
      +     '</div>'
      +   '</div>'
      +   '<div class="ldsp-sb-body" id="ldspSbBody"></div>'
      + '</aside>'
      + '<section class="ldsp-main">'
      +   '<div class="ldsp-inbar">'
      +     '<div class="ldsp-inbar-left" id="ldspInbarLeft"></div>'
      +     '<div class="ldsp-inbar-right"><span class="ldsp-count" id="ldspCount">0 / 0</span><button class="ldsp-ibtn" id="ldspDrBtn" type="button" data-tip="句内解析">' + ICONS.panelRight + '</button></div>'
      +   '</div>'
      +   '<div class="ldsp-prog"><div class="ldsp-prog-fill" id="ldspProgFill"></div></div>'
      +   '<div class="ldsp-scroll"><div class="ldsp-inner" id="ldspInner"></div></div>'
      +   '<footer class="ldsp-bot" id="ldspBot"></footer>'
      + '</section>'
      + '<aside class="ldsp-dr collapsed" id="ldspDr">'
      +   '<div class="ldsp-dr-head"><span class="ldsp-sb-title">句内解析</span><button class="ldsp-ibtn" id="ldspCloseRight" type="button" data-tip="收起解析">' + ICONS.x + '</button></div>'
      +   '<div class="ldsp-dr-body" id="ldspDrBody"></div>'
      + '</aside>'
      + '<input class="ldsp-hidden-inp" id="ldspHiddenInp" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="输入当前词" />'
      + '<div id="ldspModalSlot"></div>'
      + '</div>';

    var rootEl = document.getElementById("ldspRoot");
    if (!rootEl) return;

    rootEl.addEventListener("click", function (e) {
      if (e.target.closest("#ldspModeTrigger")) {
        e.stopPropagation();
        state.modeMenuOpen = !state.modeMenuOpen;
        renderInbarLeft();
        return;
      }
      var pickMode = e.target.closest("[data-pick-mode]");
      if (pickMode) {
        state.mode = pickMode.getAttribute("data-pick-mode");
        state.modeMenuOpen = false;
        resetTransient();
        renderAll();
        return;
      }
      if (state.modeMenuOpen && !e.target.closest("#ldspModePop")) {
        state.modeMenuOpen = false;
        renderInbarLeft();
      }

      if (e.target.closest("#ldspCloseLeft")) { state.leftOpen = false; renderSidebar(); renderStage(); return; }
      if (e.target.closest("#ldspOpenLeft")) { state.leftOpen = true; renderSidebar(); renderStage(); return; }
      if (e.target.closest("#ldspDrBtn")) { state.rightOpen = !state.rightOpen; renderStage(); renderDrawer(); return; }
      if (e.target.closest("#ldspCloseRight")) { state.rightOpen = false; renderStage(); renderDrawer(); return; }
      if (e.target.closest("#ldspAddBtn") || e.target.closest("#ldspEmptyAdd")) { state.modalMode = "add_sent"; renderModal(); return; }
      if (e.target.closest("#ldspEmptyAll")) { state.scope = "all"; state.idx = 0; rebuildQueue(); resetTransient(); renderAll(); return; }

      if (e.target.closest("#ldspModalClose") || e.target.closest("#ldspModalCancel") || e.target.id === "ldspModalMask") {
        state.modalMode = null; renderModal(); return;
      }
      var addTabBtn = e.target.closest("[data-ldsp-add-tab]");
      if (addTabBtn) {
        var nt = addTabBtn.getAttribute("data-ldsp-add-tab");
        var br = document.getElementById("ldspBatchRaw");
        if (br) state.addRaw = br.value;
        var fi = document.getElementById("ldspFolderInput");
        if (fi && state.addTab !== "listen") state.addFolder = fi.value;
        state.addTab = nt;
        state.addErr = "";
        if (nt === "listen") {
          state.addFolder = "";
          if (!state.listenMaterials || !state.listenMaterials.length) {
            state.listenLoading = true;
            renderModal();
            var bLs = bridge();
            if (bLs && typeof bLs.getListeningMaterials === "function") {
              bLs.getListeningMaterials().then(function (mats) {
                state.listenLoading = false;
                state.listenMaterials = Array.isArray(mats) ? mats : [];
                state.listenId = state.listenMaterials[0] ? state.listenMaterials[0].id : "";
                state.listenChecked = {};
                if (state.modalMode === "add_sent") renderModal();
              });
            } else { state.listenLoading = false; renderModal(); }
            return;
          }
        }
        renderModal();
        return;
      }
      if (e.target.closest("#ldspAiCleanBtn")) {
        var br2 = document.getElementById("ldspBatchRaw");
        var rv = br2 ? br2.value.trim() : "";
        if (!rv) { state.addErr = "请先粘贴要清洗的内容"; renderModal(); return; }
        state.addRaw = rv;
        state.addCleaning = true;
        state.addErr = "";
        renderModal();
        aiCleanSentenceRaw(rv).then(function (cleaned) {
          state.addCleaning = false;
          state.addRaw = cleaned;
          state.addErr = "";
          if (state.modalMode === "add_sent") renderModal();
        }).catch(function (err) {
          state.addCleaning = false;
          state.addErr = String(err && err.message || err || "AI 清洗失败");
          if (state.modalMode === "add_sent") renderModal();
        });
        return;
      }
      var lBulk = e.target.closest("[data-ldsp-ls-bulk]");
      if (lBulk) {
        var bAct = lBulk.getAttribute("data-ldsp-ls-bulk");
        var cmLs = (state.listenMaterials || []).find(function (x) { return x.id === state.listenId; });
        if (cmLs) {
          state.listenChecked = state.listenChecked || {};
          for (var bi = 0; bi < cmLs.segments.length; bi++) state.listenChecked[bi] = (bAct === "all");
          renderModal();
        }
        return;
      }
      var lChk = e.target.closest("[data-ldsp-ls-chk]");
      if (lChk) {
        state.listenChecked = state.listenChecked || {};
        state.listenChecked[Number(lChk.getAttribute("data-ldsp-ls-chk"))] = !!lChk.checked;
        renderModal();
        return;
      }
      if (e.target.closest("#ldspModalSaveBatch")) {
        var br3 = document.getElementById("ldspBatchRaw");
        var fi3 = document.getElementById("ldspFolderInput");
        var folder = (fi3 ? fi3.value.trim() : "") || "自定义句集";
        var parsed = parseMultiFormatSentences(br3 ? br3.value : "");
        if (!parsed.length) { state.addErr = "未识别到有效英文句子，请检查格式或点击「AI 清洗整理」"; renderModal(); return; }
        var listB = loadCustomSets();
        var nowTs = Date.now();
        for (var pi = parsed.length - 1; pi >= 0; pi--) {
          listB.unshift({ id: "c_" + nowTs + "_" + pi, en: parsed[pi].en, zh: parsed[pi].zh, target: parsed[pi].target, source: folder, folderName: folder });
        }
        saveCustomSets(listB);
        state.modalMode = null; state.addRaw = ""; state.addErr = "";
        state.scope = "custom:" + folder; state.expandedFolder = state.scope; state.idx = 0;
        loadLivePool().then(function () { resetTransient(); renderAll(); toast("已批量加入 " + parsed.length + " 句到「" + folder + "」"); });
        return;
      }
      if (e.target.closest("#ldspModalSaveListen")) {
        var cmLs2 = (state.listenMaterials || []).find(function (x) { return x.id === state.listenId; });
        if (!cmLs2) return;
        var fi4 = document.getElementById("ldspFolderInput");
        var folder4 = (fi4 ? fi4.value.trim() : "") || ("精听 · " + cmLs2.title);
        var chk4 = state.listenChecked || {};
        var picked = [];
        for (var si4 = 0; si4 < cmLs2.segments.length; si4++) {
          if (chk4[si4] !== false) picked.push(cmLs2.segments[si4]);
        }
        if (!picked.length) return;
        var listL = loadCustomSets();
        var nowTs4 = Date.now();
        for (var pl = picked.length - 1; pl >= 0; pl--) {
          listL.unshift({ id: "c_ls_" + nowTs4 + "_" + pl, en: picked[pl].en, zh: picked[pl].zh || "", target: "", source: folder4, folderName: folder4 });
        }
        saveCustomSets(listL);
        state.modalMode = null;
        state.scope = "custom:" + folder4; state.expandedFolder = state.scope; state.idx = 0;
        loadLivePool().then(function () { resetTransient(); renderAll(); toast("已从精听导入 " + picked.length + " 句到「" + folder4 + "」"); });
        return;
      }
      if (e.target.closest("#ldspModalSave")) {
        var enEl = document.getElementById("ldspNewEn");
        var zhEl = document.getElementById("ldspNewZh");
        var tgEl = document.getElementById("ldspNewTarget");
        var fi1 = document.getElementById("ldspFolderInput");
        var folder1 = (fi1 ? fi1.value.trim() : "") || "自定义句集";
        var enVal = enEl ? enEl.value.trim() : "";
        if (!enVal) { toast("请填写英文原句"); return; }
        var st1 = _spStripChunk(enVal);
        var list = loadCustomSets();
        list.unshift({
          id: "c_" + Date.now(),
          en: st1.en,
          zh: zhEl ? zhEl.value.trim() : "",
          target: (tgEl ? tgEl.value.trim() : "") || st1.target,
          source: folder1,
          folderName: folder1
        });
        saveCustomSets(list);
        state.modalMode = null;
        state.scope = "custom:" + folder1; state.expandedFolder = state.scope;
        state.idx = 0;
        loadLivePool().then(function () { resetTransient(); renderAll(); toast("已加入「" + folder1 + "」"); });
        return;
      }

      var delBtn = e.target.closest("[data-del-custom]");
      if (delBtn) {
        e.stopPropagation();
        var delId = delBtn.getAttribute("data-del-custom");
        saveCustomSets(loadCustomSets().filter(function (x) { return x.id !== delId; }));
        loadLivePool().then(function () { resetTransient(); renderAll(); toast("已删除"); });
        return;
      }

      var jump = e.target.closest("[data-jump-id]");
      if (jump) {
        state.scope = jump.getAttribute("data-jump-folder");
        rebuildQueue();
        var jid = jump.getAttribute("data-jump-id");
        for (var k = 0; k < state.queue.length; k++) {
          if (state.queue[k].id === jid) { state.idx = k; break; }
        }
        if (typeof window !== "undefined" && window.innerWidth <= 720) state.leftOpen = false;
        resetTransient();
        renderAll();
        return;
      }

      if (e.target.closest("#ldspSbMoreBtn")) {
        state.sbShowAllFolders = !state.sbShowAllFolders;
        renderSidebar();
        return;
      }

      var fBtn = e.target.closest("[data-folder]");
      if (fBtn) {
        var fId = fBtn.getAttribute("data-folder");
        state.expandedFolder = (state.expandedFolder === fId) ? "" : fId;
        state.scope = fId;
        state.idx = 0;
        rebuildQueue();
        resetTransient();
        renderAll();
        return;
      }

      var sBtn = e.target.closest("[data-scope]");
      if (sBtn) {
        state.scope = sBtn.getAttribute("data-scope");
        state.idx = 0;
        rebuildQueue();
        resetTransient();
        renderAll();
        return;
      }

      // Scramble style switch (backbone / linear) & AI skeleton modal
      var ssBtn = e.target.closest("[data-scram-style]");
      if (ssBtn) {
        var nextStyle = ssBtn.getAttribute("data-scram-style");
        if (nextStyle !== state.scramStyle) {
          state.scramStyle = nextStyle;
          initScrambleForItem(getCurrent());
          renderStage(); renderBotBar();
        }
        return;
      }
      if (e.target.closest("#ldspSkelAiBtn") || e.target.closest("#ldspSkelAiInline")) {
        state.modalMode = "skel_ai";
        state.skelAiErr = ""; state.skelAiInfo = ""; state.skelAiPaste = "";
        renderModal();
        return;
      }
      var skScopeBtn = e.target.closest("[data-skel-scope]");
      if (skScopeBtn) {
        state.skelAiScope = skScopeBtn.getAttribute("data-skel-scope");
        state.skelAiErr = ""; state.skelAiInfo = "";
        renderModal();
        return;
      }
      if (e.target.closest("#ldspSkelCopyPrompt")) {
        var tgs = getSkelTargetItems(state.skelAiScope);
        if (!tgs.length) { state.skelAiErr = "当前没有可拆解的句子"; renderModal(); return; }
        var pr = buildSkelPrompt(tgs);
        var fallbackCopy = function () {
          try {
            var tmp = document.createElement("textarea");
            tmp.value = pr;
            tmp.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
            document.body.appendChild(tmp);
            tmp.select();
            var ok = document.execCommand && document.execCommand("copy");
            document.body.removeChild(tmp);
            if (ok) {
              state.skelAiInfo = "已复制提示词 (" + tgs.length + " 句)";
              state.skelAiErr = "";
            } else {
              state.skelAiErr = "浏览器限制了自动复制，请重试或直接使用 API 拆解";
            }
          } catch (_) {
            state.skelAiErr = "浏览器限制了自动复制，请重试或直接使用 API 拆解";
          }
          renderModal();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pr).then(function () {
            state.skelAiInfo = "已复制提示词 (" + tgs.length + " 句)";
            state.skelAiErr = "";
            renderModal();
          }).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
        return;
      }
      if (e.target.closest("#ldspSkelApplyJson")) {
        var taJ = document.getElementById("ldspSkelJsonPaste");
        var jVal = taJ ? taJ.value : state.skelAiPaste;
        state.skelAiPaste = jVal;
        var resJ = applySkelJsonText(jVal);
        if (resJ.ok > 0) {
          state.skelAiInfo = "已缓存 " + resJ.ok + " 句" + (resJ.fail ? ("，拦截 " + resJ.fail + " 句") : "");
          state.skelAiErr = "";
          state.scramStyle = "backbone";
          initScrambleForItem(getCurrent());
          renderStage(); renderBotBar(); renderModal();
        } else {
          state.skelAiErr = resJ.err || "未通过校验";
          state.skelAiInfo = "";
          renderModal();
        }
        return;
      }
      if (e.target.closest("#ldspSkelRunApi")) {
        var tgsA = getSkelTargetItems(state.skelAiScope);
        if (!tgsA.length) { state.skelAiErr = "当前没有可拆解的句子"; renderModal(); return; }
        state.skelAiBusy = true; state.skelAiErr = ""; state.skelAiInfo = "";
        renderModal();
        runSkelAiApi(tgsA).then(function (rawOut) {
          state.skelAiBusy = false;
          state.skelAiPaste = rawOut;
          var resA = applySkelJsonText(rawOut);
          if (resA.ok > 0) {
            state.skelAiInfo = "已缓存 " + resA.ok + " 句" + (resA.fail ? ("，拦截 " + resA.fail + " 句") : "");
            state.scramStyle = "backbone";
            initScrambleForItem(getCurrent());
            renderStage(); renderBotBar();
          } else {
            state.skelAiErr = resA.err || "API 返回未通过无损校验";
          }
          if (state.modalMode === "skel_ai") renderModal();
        }).catch(function (err) {
          state.skelAiBusy = false;
          state.skelAiErr = String(err && err.message || err || "AI 拆解失败");
          if (state.modalMode === "skel_ai") renderModal();
        });
        return;
      }
      if (e.target.closest("#ldspSkelClearCur")) {
        var curC = getCurrent();
        if (curC) {
          var cMap = loadSkelCache();
          delete cMap[skelCacheKey(curC.en)];
          saveSkelCache(cMap);
          initScrambleForItem(curC);
          state.skelAiInfo = "已清除当前句的 AI 骨架缓存";
          state.skelAiErr = "";
          renderStage(); renderBotBar(); renderModal();
        }
        return;
      }

      // Scramble pick / unpick / slot focus
      var pBtn = e.target.closest("[data-pick]");
      if (pBtn) { pickScrambleChunk(parseInt(pBtn.getAttribute("data-pick"), 10)); return; }
      var inspNode = e.target.closest("[data-inspect-slot]");
      if (inspNode && state.scramStatus === "ok") {
        var iPos = parseInt(inspNode.getAttribute("data-inspect-slot"), 10);
        if (!isNaN(iPos)) {
          state.scramInspectSlot = iPos;
          state.scramSwapSlot = -1;
          renderStage();
        }
        return;
      }
      if (e.target.closest("[data-toggle-swap]") && state.scramStatus === "ok") {
        var skSw = state.scramSkel;
        var curInsp = state.scramInspectSlot >= 0 ? state.scramInspectSlot : (skSw && skSw.coreIdx === 0 ? 1 : 0);
        state.scramSwapSlot = (state.scramSwapSlot === curInsp) ? -1 : curInsp;
        renderStage();
        return;
      }
      if (e.target.closest("[data-speak-group]") && state.scramStatus === "ok") {
        var skSp = state.scramSkel;
        if (skSp) {
          var orderedSp = state.scramSlots.map(function (si) { return state.scramShuffled[si]; });
          var curSp = state.scramInspectSlot >= 0 ? state.scramInspectSlot : (skSp.coreIdx === 0 ? 1 : 0);
          var fMetaSp = orderedSp[curSp];
          var hPosSp = -1;
          if (fMetaSp && fMetaSp.host && fMetaSp.host !== "整句" && fMetaSp.host !== "前词") {
            if (orderedSp[skSp.coreIdx] && hasHostWord(orderedSp[skSp.coreIdx].text, fMetaSp.host)) hPosSp = skSp.coreIdx;
            else {
              for (var k = 0; k < orderedSp.length; k++) {
                if (k !== curSp && orderedSp[k] && hasHostWord(orderedSp[k].text, fMetaSp.host)) { hPosSp = k; break; }
              }
            }
          }
          var phrase = buildProsodicPhrase(orderedSp, curSp, hPosSp);
          if (phrase) {
            speakText(phrase);
            state.scramSpeakFlash = phrase.length > 26 ? (phrase.slice(0, 26) + "…") : phrase;
            renderStage();
            clearTimeout(state._speakFlashTimer);
            state._speakFlashTimer = setTimeout(function () {
              state.scramSpeakFlash = "";
              if (state.mode === "scramble" && state.scramStatus === "ok") renderStage();
            }, 1300);
          }
        }
        return;
      }
      var stepBtn = e.target.closest("[data-inspect-step]");
      if (stepBtn && state.scramStatus === "ok" && state.scramSkel) {
        var delta = parseInt(stepBtn.getAttribute("data-inspect-step"), 10) || 1;
        var total = state.scramSlots.length || 1;
        var curI = state.scramInspectSlot >= 0 ? state.scramInspectSlot : (state.scramSkel.coreIdx === 0 ? 1 : 0);
        state.scramInspectSlot = (curI + delta + total) % total;
        state.scramSwapSlot = -1;
        state.scramSpeakFlash = "";
        renderStage();
        return;
      }
      if (e.target.closest("[data-send-speaking]") && state.scramStatus === "ok") {
        var curItemSp = getCurrent();
        var skToSp = state.scramSkel;
        if (curItemSp && skToSp) {
          var orderedToSp = state.scramSlots.map(function (si) { return state.scramShuffled[si]; });
          var curFIdx = state.scramInspectSlot >= 0 ? state.scramInspectSlot : (skToSp.coreIdx === 0 ? 1 : 0);
          var fCh = orderedToSp[curFIdx] || orderedToSp[skToSp.coreIdx];
          var coreCh = orderedToSp[skToSp.coreIdx];
          var payload = {
            en: curItemSp.en,
            zh: curItemSp.zh,
            coreText: coreCh ? coreCh.text : "",
            focusChunk: fCh ? fCh.text : "",
            hostWord: fCh ? (fCh.host || "") : "",
            relLabel: fCh ? (fCh.rel || fCh.label || "") : "",
            why: fCh ? buildFallbackWhy(fCh) : ""
          };
          if (typeof window.__switchPracticeTrack === "function") {
            window.__switchPracticeTrack("speaking");
          } else {
            var spTab = document.querySelector('#studyModeTabs [data-mode="speaking"], [data-track="speaking"]');
            if (spTab) spTab.click();
          }
          setTimeout(function () {
            if (window.LD_SPEAKING && typeof window.LD_SPEAKING.practiceHookSentence === "function") {
              window.LD_SPEAKING.practiceHookSentence(payload);
            }
          }, 80);
        }
        return;
      }
      if (e.target.closest("#ldspBlindScram")) {
        state.scramBlind = !state.scramBlind;
        renderStage(); renderBotBar(); return;
      }
      var upSlotBtn = e.target.closest("[data-unpick-slot]");
      if (upSlotBtn) { unpickScrambleSlot(parseInt(upSlotBtn.getAttribute("data-unpick-slot"), 10)); return; }
      var skSlotBtn = e.target.closest("[data-skel-slot]");
      if (skSlotBtn) {
        var spIdx = parseInt(skSlotBtn.getAttribute("data-skel-slot"), 10);
        if (!isNaN(spIdx) && state.scramSlots[spIdx] === -1) {
          state.scramActiveSlot = spIdx;
          renderStage();
        }
        return;
      }
      var upBtn = e.target.closest("[data-unpick]");
      if (upBtn) { unpickScrambleAt(parseInt(upBtn.getAttribute("data-unpick"), 10)); return; }
      if (e.target.closest("#ldspResetScram")) {
        initScrambleForItem(getCurrent());
        renderStage(); renderBotBar(); return;
      }

      if (e.target.closest("#ldspSwapChunkBtn")) { cycleChunkCandidate(1); return; }
      var pickCand = e.target.closest("[data-pick-cand]");
      if (pickCand) {
        var cidx = parseInt(pickCand.getAttribute("data-pick-cand"), 10);
        if (!isNaN(cidx)) selectChunkCandidate(cidx);
        return;
      }
      if (e.target.closest("#ldspClearYellowBtn")) { clearCurrentYellow(); return; }
      if (e.target.closest("#ldspBlindBtn")) {
        state.blind = !state.blind;
        renderStage();
        renderBotBar();
        if (state.blind) { var it = getCurrent(); if (it) speakText(it.en); }
        return;
      }
      if (e.target.closest("#ldspSwapDirBtn")) {
        state.transDir = state.transDir === "zh2en" ? "en2zh" : "zh2en";
        state.hintLevel = 0; state.transChecked = false; state.transFixMode = false;
        if (state.transDir === "zh2en" && state.transInputMode === "wordlock") initTransWordLock(getCurrent());
        renderStage(); renderBotBar(); return;
      }
      var tmBtn = e.target.closest("[data-trans-mode]");
      if (tmBtn) {
        var nextTm = tmBtn.getAttribute("data-trans-mode");
        if (nextTm !== state.transInputMode) {
          state.transInputMode = nextTm;
          state.transFixMode = false;
          state.transChecked = false;
          state.hintLevel = 0;
          if (nextTm === "wordlock") initTransWordLock(getCurrent());
          renderStage(); renderBotBar();
        }
        return;
      }
      if (e.target.closest("#ldspFixMissedBtn")) {
        enterTransFixMode(getCurrent());
        renderStage(); renderBotBar(); return;
      }
      if (e.target.closest("#ldspExitFixBtn")) {
        state.transFixMode = false;
        renderStage(); renderBotBar(); return;
      }
      var wlSlot = e.target.closest("[data-wl-slot]");
      if (wlSlot) {
        var sIdx = parseInt(wlSlot.getAttribute("data-wl-slot"), 10);
        if (!isNaN(sIdx) && state.transSlots[sIdx] && !state.transSlots[sIdx].locked) {
          state.transActiveSlot = sIdx;
          updateSlotDomInPlace();
          focusHiddenEngine();
        }
        return;
      }
      if (e.target.closest("#ldspWlWrap")) { focusHiddenEngine(); return; }
      if (e.target.closest("#ldspPlay")) { var cur = getCurrent(); if (cur) speakText(cur.en); return; }
      if (e.target.closest("#ldspPrev")) { step(-1); return; }
      if (e.target.closest("#ldspNext") || e.target.closest("#ldspNextMain")) { step(1); return; }
      if (e.target.closest("#ldspLoop")) { var c2 = getCurrent(); if (c2) toggleLoop(c2.en); return; }
      if (e.target.closest("#ldspPrimary")) { handlePrimary(); return; }
      if (e.target.closest("#ldspPeek")) { handlePeek(); return; }
      if (e.target.closest("#ldspStarBtn")) { toggleCurrentStar(); return; }
      var srsBtn = e.target.closest("[data-srs]");
      if (srsBtn) { rateCurrentSrs(srsBtn.getAttribute("data-srs")); return; }

      var ow = e.target.closest("[data-open-word]");
      if (ow && root.__LD_FSI_BRIDGE__ && typeof root.__LD_FSI_BRIDGE__.openDetailForWord === "function") {
        root.__LD_FSI_BRIDGE__.openDetailForWord(ow.getAttribute("data-open-word"));
      }
    });

        rootEl.addEventListener("change", function (e) {
      if (e.target && e.target.id === "ldspListenSel") {
        state.listenId = e.target.value;
        state.listenChecked = {};
        state.addFolder = "";
        renderModal();
      }
    });
    rootEl.addEventListener("input", function (e) {
      if (e.target && e.target.id === "ldspBatchRaw") {
        state.addRaw = e.target.value;
        var ce = document.getElementById("ldspBatchCnt");
        if (ce) {
          var c = parseMultiFormatSentences(e.target.value).length;
          ce.textContent = c ? ("已自动识别 " + c + " 句") : "粘贴后自动识别句数";
        }
      }
      if (e.target && e.target.id === "ldspListenSearch") {
        state.listenQuery = e.target.value;
        renderModal();
        var inp = document.getElementById("ldspListenSearch");
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      }
    });
rootEl.addEventListener("input", function (e) {
      if (e.target.id === "ldspChunkInp") { state.chunkVal = e.target.value; state.chunkStatus = ""; }
      else if (e.target.id === "ldspTransTa") {
        state.transVal = (e.target.textContent || "").replace(/\u00a0/g, " ");
      }
      else if (e.target.id === "ldspHiddenInp") {
        if (state.transSlotDone || state.transActiveSlot < 0) { e.target.value = ""; return; }
        var idx = state.transActiveSlot;
        var sl = state.transSlots[idx];
        if (!sl || sl.locked) return;
        // Strip leading spaces (muscle-memory spacebar right after auto-jump!)
        var raw = e.target.value.replace(/^\s+/, "");
        if (raw !== e.target.value) e.target.value = raw;
        // If user typed a trailing space after non-empty input, treat as word submit
        if (/\s$/.test(raw)) {
          sl.val = raw.trim();
          e.target.value = sl.val;
          validateTransSlot(idx);
          return;
        }
        // Cap overshoot so a mistyped word never swallows the next word
        if (raw.length > sl.clean.length + 3) {
          raw = raw.slice(0, sl.clean.length + 3);
          e.target.value = raw;
        }
        sl.val = raw;
        sl.err = false;
        // 0ms Auto-Jump: exact match locks word green and advances immediately!
        if (normalizeChunk(sl.val) === normalizeChunk(sl.clean)) {
          lockSlotAndAdvance(idx);
        } else {
          updateSlotDomInPlace();
        }
      }
    });

    rootEl.addEventListener("paste", function (e) {
      if (e.target.id === "ldspTransTa") {
        e.preventDefault();
        var txt = (e.clipboardData || root.clipboardData).getData("text/plain") || "";
        document.execCommand("insertText", false, txt);
      }
    });

    rootEl.addEventListener("keydown", function (e) {
      if (e.target.id === "ldspChunkInp") {
        if (e.key === "Enter") {
          e.preventDefault();
          if (state.chunkStatus === "ok") step(1);
          else handlePrimary();
        } else if (e.key === "Tab") {
          e.preventDefault();
          handlePeek();
        }
      } else if (e.target.id === "ldspTransTa") {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handlePrimary();
        } else if (e.key === "Tab") {
          e.preventDefault();
          handlePeek();
        }
      } else if (e.target.id === "ldspHiddenInp") {
        if (state.transSlotDone) {
          if (state.mode === "chunk") {
            if (e.key === "Enter") { e.preventDefault(); step(1); }
            return;
          }
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); rateCurrentSrs("know"); }
          else if (e.key === "1") { e.preventDefault(); rateCurrentSrs("hard"); }
          else if (e.key === "2") { e.preventDefault(); rateCurrentSrs("vague"); }
          else if (e.key === "3") { e.preventDefault(); rateCurrentSrs("know"); }
          return;
        }
        var idx = state.transActiveSlot;
        var sl = state.transSlots[idx];
        if (e.key === " ") {
          e.preventDefault();
          // Swallow space right after auto-jump when new slot is still empty!
          if (!sl || !sl.val) return;
          validateTransSlot(idx);
        } else if (e.key === "Enter") {
          e.preventDefault();
          validateTransSlot(idx);
        } else if (e.key === "Tab") {
          e.preventDefault();
          handlePeek();
        } else if (e.key === "Backspace" && (!sl || !sl.val)) {
          for (var p = idx - 1; p >= 0; p--) {
            if (!state.transSlots[p].locked) {
              e.preventDefault();
              state.transActiveSlot = p;
              updateSlotDomInPlace();
              focusHiddenEngine();
              break;
            }
          }
        }
      }
    });

    state.mounted = true;
  }

  root.LD_SENTENCE = {
    WEAK_SYNTAX_BUCKETS: WEAK_SYNTAX_BUCKETS,
    classifySentenceBuckets: classifySentenceBuckets,
    recordWeakSyntax: recordWeakSyntax,
    getWeakSyntaxStats: getWeakSyntaxStats,
    buildWeakInterleavedQueue: buildWeakInterleavedQueue,
    renderWordDiff: renderWordDiff,
    open: async function (opts) {
      mount();
      state.open = true;
      if (typeof window !== "undefined" && window.innerWidth <= 720) state.leftOpen = false;
      if (opts && opts.artId) state.scope = "art:" + opts.artId;
      await loadLivePool();
      resetTransient();
      renderAll();
    },
    stop: function () {
      state.open = false;
      stopAudio();
      state.modalMode = null;
      state.modeMenuOpen = false;
    },
    setMode: function (m) {
      if (m === "chunk" || m === "scramble" || m === "trans") {
        state.mode = m;
        resetTransient();
        renderAll();
      }
    },
    practiceReaderSentence: function (sentObj) {
      if (!sentObj || !sentObj.en) return;
      mount();
      state.open = true;
      if (!Array.isArray(state.pool)) state.pool = [];
      var enClean = String(sentObj.en).trim();
      var enLo = enClean.toLowerCase();
      var foundIdx = -1;
      for (var i = 0; i < state.pool.length; i++) {
        if (String(state.pool[i].en || "").trim().toLowerCase() === enLo) {
          foundIdx = i;
          if (sentObj.zhAlign) state.pool[i].zhAlign = sentObj.zhAlign;
          if (sentObj.zh && !state.pool[i].zh) state.pool[i].zh = sentObj.zh;
          break;
        }
      }
      var targetItem;
      if (foundIdx >= 0) {
        targetItem = state.pool[foundIdx];
      } else {
        targetItem = {
          id: "rd_link_" + Date.now(),
          en: enClean,
          zh: String(sentObj.zh || "").trim(),
          zhAlign: sentObj.zhAlign || null,
          source: sentObj.source || "精读联动",
          folderId: "rd_link",
          folderName: sentObj.source || "精读联动",
          target: ""
        };
        state.pool.unshift(targetItem);
      }
      state.mode = "scramble";
      state.scramStyle = "backbone";
      state.queue = [targetItem].concat(state.pool.filter(function (x) { return x !== targetItem; }));
      state.idx = 0;
      resetTransient();
      renderAll();
    },
    handleKeydown: function (e) {
      if (!e || e._ldspHandled) return false;
      if (state.modeMenuOpen && e.key === "Escape") {
        e.preventDefault(); e.stopPropagation();
        state.modeMenuOpen = false; renderInbarLeft();
        return true;
      }
      if (state.modalMode) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); state.modalMode = null; renderModal(); return true; }
        return false;
      }
      var tag = (e.target && e.target.tagName) || "";
      var isHiddenChunkInp = !!(e.target && e.target.id === "ldspHiddenInp");
      if (isHiddenChunkInp && state.mode !== "chunk") { try { e.target.blur(); } catch (_) {} }
      var isTyping = (!isHiddenChunkInp || state.mode === "chunk") && (tag === "INPUT" || tag === "TEXTAREA" || !!(e.target && e.target.isContentEditable));

      if (e.altKey && ["1", "2", "3"].indexOf(e.key) !== -1) {
        e.preventDefault();
        var map = { "1": "chunk", "2": "scramble", "3": "trans" };
        state.mode = map[e.key];
        state.modeMenuOpen = false;
        resetTransient();
        renderAll();
        return true;
      }
      if (e.altKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        var itR = getCurrent();
        if (itR) speakText(itR.en);
        return true;
      }
      if (e.altKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        var itL = getCurrent();
        if (itL) toggleLoop(itL.en);
        return true;
      }
      if (e.altKey && e.key.toLowerCase() === "c" && state.mode === "chunk") {
        e.preventDefault();
        cycleChunkCandidate(1);
        return true;
      }
      if (isTyping) return false;

      if (e.key === "ArrowRight") { e.preventDefault(); step(1); return true; }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); return true; }
      if (e.key.toLowerCase() === "r") { e.preventDefault(); var it = getCurrent(); if (it) speakText(it.en); return true; }
      if (e.key.toLowerCase() === "l") { e.preventDefault(); var it2 = getCurrent(); if (it2) toggleLoop(it2.en); return true; }
      if (e.key.toLowerCase() === "h") {
        e.preventDefault();
        if (state.mode === "chunk" && state.chunkStatus === "ok") clearCurrentYellow();
        else toggleCurrentStar();
        return true;
      }
      if (e.key === " ") { e.preventDefault(); var it3 = getCurrent(); if (it3) speakText(it3.en); return true; }
      if (state.mode === "scramble") {
        if (e.key === "Backspace" && state.scramStatus !== "ok") {
          if (state.scramStyle === "backbone" && state.scramSkel && state.scramPhase === "details") {
            for (var bp = state.scramSlots.length - 1; bp >= 0; bp--) {
              if (bp !== state.scramSkel.coreIdx && state.scramSlots[bp] !== -1) {
                e.preventDefault();
                unpickScrambleSlot(bp);
                return true;
              }
            }
          } else if (state.scramPicked.length) {
            e.preventDefault();
            unpickScrambleAt(state.scramPicked.length - 1);
            return true;
          }
        }
        if (e.key === "Tab") { e.preventDefault(); handlePeek(); return true; }
        if (e.key === "Enter" && state.scramStatus === "ok") { e.preventDefault(); step(1); return true; }
      }
      if (state.mode === "trans" && state.transSlotDone && e.key === "Enter") {
        e.preventDefault();
        rateCurrentSrs("know");
        return true;
      }
      if (state.mode === "trans" && (state.transChecked || state.transSlotDone) && ["1", "2", "3"].indexOf(e.key) !== -1) {
        e.preventDefault();
        var rMap = { "1": "hard", "2": "vague", "3": "know" };
        rateCurrentSrs(rMap[e.key]);
        return true;
      }
      return false;
    }
  };

  // Self-contained fallback listener (guarded by state.open, visibility, and e._ldspHandled to never double-fire in let's do it.html)
  var _origHandleKeydown = root.LD_SENTENCE.handleKeydown;
  root.LD_SENTENCE.handleKeydown = function (e) {
    var handled = _origHandleKeydown(e);
    if (handled && e) e._ldspHandled = true;
    return handled;
  };
  document.addEventListener("keydown", function (e) {
    if (!state.open || !e || e._ldspHandled) return;
    var rootEl = document.getElementById("ldspRoot");
    if (!rootEl || rootEl.offsetParent === null) return;
    root.LD_SENTENCE.handleKeydown(e);
  });
})(window);
