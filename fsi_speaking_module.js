/* ============================================================================
 * fsi_speaking_module.js  —  v3.2.15 口语练习（极简专注台 · 全功能保留）
 * 设计理念：参考 Speak / ELSA Speak 的单焦点极简舞台，顶部只保留 3 模式切换 + 1 个「配置」浮层，
 * 全部次级配置（题源/轮数/韵律谱/句型库/统计）收纳进配置浮层，主舞台零干扰、高留白。
 * ============================================================================ */
(function () {
  "use strict";

  var LS_FSI_SRS = "ld_fsi_srs_v1";
  var LS_YELLOW = "vocab_web_yellow_v1";
  var LS_AI_CFG = "vocab_ai_cfg_v1";
  var LS_ACCENT = "ld_accent_v1";
  var LS_CUSTOM = "ld_fsi_custom_v1";
  var THEME_COLORS = ["#82b4f6", "#e8a87c", "#f08ca8", "#65ceb9", "#b79ef5", "#efc674"];
  var DEFAULT_THEME_META = [
    { name: "日常社交", color: "#65ceb9", builtin: true },
    { name: "职场沟通", color: "#82b4f6", builtin: true },
    { name: "委婉协商", color: "#e8a87c", builtin: true },
    { name: "观点表达", color: "#f08ca8", builtin: true }
  ];

  var PATTERNS = [
    {
      id: "p_wondering", theme: "委婉协商",
      chunk: "I was wondering if I could...",
      prefix: "I was wondering if I could",
      suffix: "?",
      slotType: "vp_base",
      zh: "委婉提出请求",
      tag: "职场 / 日常",
      skeleton: ["wondering", "if", "could"],
      shadowPlain: "I was wondering if I could borrow your charger for a sec?",
      drills: [
        { cue: "借一下你的充电器", hint: "borrow your charger", keys: ["borrow", "charger"], ans: "I was wondering if I could borrow your charger?" },
        { cue: "把会议推迟半小时", hint: "push the meeting back half an hour", keys: ["meeting", "back"], ans: "I was wondering if I could push the meeting back half an hour?" },
        { cue: "换到靠窗的座位", hint: "switch to a window seat", keys: ["window", "seat"], ans: "I was wondering if I could switch to a window seat?" },
        { cue: "周五提前下班", hint: "leave a bit early on Friday", keys: ["early", "friday"], ans: "I was wondering if I could leave a bit early on Friday?" },
        { cue: "看一眼你的笔记", hint: "take a look at your notes", keys: ["look", "notes"], ans: "I was wondering if I could take a look at your notes?" },
        { cue: "把截止日期延后一天", hint: "extend the deadline by a day", keys: ["deadline", "day"], ans: "I was wondering if I could extend the deadline by a day?" }
      ],
      scenario: "你明天下午临时有个牙医预约，想礼貌地问主管能不能下午三点提前下班，并保证今晚把报表发完。",
      modelAns: "I was wondering if I could head out around three tomorrow for a dentist appointment—I'll make sure the report is in your inbox tonight."
    },
    {
      id: "p_thing_is", theme: "职场沟通",
      chunk: "The thing is, we've got to ...",
      prefix: "The thing is, we've got to",
      suffix: ".",
      slotType: "vp_base",
      zh: "直入核心前提",
      tag: "推进 / 谈判",
      skeleton: ["thing", "is", "got"],
      shadowPlain: "The thing is, we've got to ship this before Friday.",
      drills: [
        { cue: "周五前必须上线", hint: "ship this before Friday", keys: ["ship", "friday"], ans: "The thing is, we've got to ship this before Friday." },
        { cue: "先把成本压下来", hint: "keep the costs down first", keys: ["costs", "down"], ans: "The thing is, we've got to keep the costs down first." },
        { cue: "先搞清楚用户真正要什么", hint: "figure out what users actually need", keys: ["figure", "need"], ans: "The thing is, we've got to figure out what users actually need." },
        { cue: "留出足够的缓冲时间", hint: "leave enough buffer time", keys: ["buffer", "time"], ans: "The thing is, we've got to leave enough buffer time." },
        { cue: "先把这个漏洞补上", hint: "fix this bug first", keys: ["fix", "bug"], ans: "The thing is, we've got to fix this bug first." },
        { cue: "在天黑前赶到酒店", hint: "get to the hotel before dark", keys: ["hotel", "dark"], ans: "The thing is, we've got to get to the hotel before dark." }
      ],
      scenario: "团队还在纠结界面配色细节，但后天就要给客户演示了，你需要礼貌但坚定地把大家拉回核心进度。",
      modelAns: "The thing is, we've got to lock down the core demo before the client call on Thursday—we can polish the colors right after."
    },
    {
      id: "p_didnt_mean", theme: "日常社交",
      chunk: "I didn't mean to ..., it just ...",
      prefix: "I didn't mean to",
      suffix: ".",
      slotType: "vp_base",
      zh: "自然致歉缓冲",
      tag: "致歉 / 补救",
      skeleton: ["didn't", "mean"],
      shadowPlain: "I didn't mean to cut you off, it just slipped out.",
      drills: [
        { cue: "打断你 / 话一下脱口而出了", hint: "cut you off / slipped out", keys: ["cut", "slipped"], ans: "I didn't mean to cut you off, it just slipped out." },
        { cue: "让你久等 / 路上突然堵车了", hint: "keep you waiting / traffic backed up", keys: ["waiting", "traffic"], ans: "I didn't mean to keep you waiting, the traffic just backed up." },
        { cue: "漏掉你的消息 / 手机静音没看到", hint: "miss your message / phone was on silent", keys: ["message", "silent"], ans: "I didn't mean to miss your message, my phone was just on silent." },
        { cue: "把事情搞复杂 / 细节比想的多", hint: "complicate things / turned out trickier", keys: ["complicate", "trickier"], ans: "I didn't mean to complicate things, it just turned out trickier." },
        { cue: "忘了带文件 / 出门太急落桌上了", hint: "forget the file / left it on my desk", keys: ["forget", "desk"], ans: "I didn't mean to forget the file, I just left it on my desk." },
        { cue: "吓到你 / 我以为你知道我来了", hint: "startle you / thought you heard me", keys: ["startle", "heard"], ans: "I didn't mean to startle you, I just thought you heard me come in." }
      ],
      scenario: "你忘了回复同事早上发来的确认邮件，下午碰面时自然道歉并说明一直在开会没来得及看邮箱。",
      modelAns: "I didn't mean to leave your email hanging—it's just been back-to-back meetings since nine."
    },
    {
      id: "p_would_mind", theme: "日常社交",
      chunk: "Would you mind if I ...?",
      prefix: "Would you mind if I",
      suffix: "?",
      slotType: "vp_past",
      zh: "礼貌征询许可（+过去式）",
      tag: "社交 / 协作",
      skeleton: ["would", "mind", "if"],
      shadowPlain: "Would you mind if I opened the window a bit?",
      drills: [
        { cue: "把窗户稍微开一点", hint: "opened the window a bit", keys: ["opened", "window"], ans: "Would you mind if I opened the window a bit?" },
        { cue: "把刚才那段录下来复习", hint: "recorded that part for review", keys: ["recorded", "review"], ans: "Would you mind if I recorded that part for review?" },
        { cue: "坐在这个空位上", hint: "took this empty seat", keys: ["took", "seat"], ans: "Would you mind if I took this empty seat?" },
        { cue: "把空调调高两度", hint: "turned the AC up a couple degrees", keys: ["turned", "degrees"], ans: "Would you mind if I turned the AC up a couple degrees?" },
        { cue: "先插一句确认个数字", hint: "jumped in to double-check a number", keys: ["jumped", "number"], ans: "Would you mind if I jumped in to double-check a number?" },
        { cue: "借用一下你的屏幕演示", hint: "shared my screen for a quick demo", keys: ["shared", "screen"], ans: "Would you mind if I shared my screen for a quick demo?" }
      ],
      scenario: "你在咖啡馆办公，邻桌插座有个空口，想礼貌问对方介不介意你插一下笔记本充电器。",
      modelAns: "Would you mind if I plugged my laptop into the spare outlet right next to you?"
    },
    {
      id: "p_from_what", theme: "观点表达",
      chunk: "From what I can tell, ...",
      prefix: "From what I can tell,",
      suffix: ".",
      slotType: "clause",
      zh: "客观谨慎判断",
      tag: "观点 / 分析",
      skeleton: ["from", "what", "tell"],
      shadowPlain: "From what I can tell, the main bottleneck is latency.",
      drills: [
        { cue: "主要瓶颈在于延迟", hint: "the main bottleneck is latency", keys: ["bottleneck", "latency"], ans: "From what I can tell, the main bottleneck is latency." },
        { cue: "他们对这个方案很满意", hint: "they're pretty happy with the proposal", keys: ["happy", "proposal"], ans: "From what I can tell, they're pretty happy with the proposal." },
        { cue: "这更像是网络问题", hint: "it looks more like a network issue", keys: ["network", "issue"], ans: "From what I can tell, it looks more like a network issue." },
        { cue: "价格短期内不会降", hint: "prices won't drop anytime soon", keys: ["prices", "drop"], ans: "From what I can tell, prices won't drop anytime soon." },
        { cue: "两边其实想要同一件事", hint: "both sides want the same thing", keys: ["both", "same"], ans: "From what I can tell, both sides actually want the same thing." },
        { cue: "这个版本稳定多了", hint: "this version is way more stable", keys: ["version", "stable"], ans: "From what I can tell, this version is way more stable." }
      ],
      scenario: "同事问你新改版的工具为什么加载变快了，你根据刚做的测试客观判断是因为省掉了重复请求。",
      modelAns: "From what I can tell, cutting out those duplicate requests made the biggest difference in load time."
    },
    {
      id: "p_not_that", theme: "委婉协商",
      chunk: "It's not that ..., it's just that ...",
      prefix: "It's not that",
      suffix: ".",
      slotType: "dual",
      zh: "高情商委婉澄清",
      tag: "解释 / 拒绝",
      skeleton: ["not", "that", "just"],
      shadowPlain: "It's not that I don't like it, it's just that I'm swamped right now.",
      drills: [
        { cue: "不想去 / 最近实在太忙了", hint: "don't want to go / swamped", keys: ["want", "swamped"], ans: "It's not that I don't want to go, it's just that I'm swamped." },
        { cue: "方案不好 / 预算有点超", hint: "bad plan / over budget", keys: ["plan", "budget"], ans: "It's not that the plan is bad, it's just that it's over budget." },
        { cue: "不信任你 / 需要走流程", hint: "don't trust you / follow the process", keys: ["trust", "process"], ans: "It's not that I don't trust you, it's just that we have to follow the process." },
        { cue: "菜不好吃 / 我已经吃饱了", hint: "food isn't good / already full", keys: ["good", "full"], ans: "It's not that the food isn't good, it's just that I'm already full." },
        { cue: "不想帮忙 / 我对这块不熟", hint: "don't want to help / not familiar", keys: ["help", "familiar"], ans: "It's not that I don't want to help, it's just that I'm not familiar with it." },
        { cue: "太贵 / 我用不上这些功能", hint: "too expensive / won't use those features", keys: ["expensive", "features"], ans: "It's not that it's too expensive, it's just that I won't use those features." }
      ],
      scenario: "朋友邀请你周末一起去徒步，你很想去但膝盖最近有点不舒服，想委婉解释不是嫌累或不想陪他。",
      modelAns: "It's not that I don't want to hang out this weekend, it's just that my knee has been acting up lately."
    }
  ,
    {
      id: "p_make_sense", theme: "职场沟通",
      chunk: "It makes sense to ...",
      zh: "理性推进建议",
      slotType: "vp_base",
      template: "It makes sense to {v}",
      skeletonTokens: ["makes", "sense", "to"],
      shadowPlain: "It makes sense to finalize the schedule before we loop in the client.",
      scenario: "会议上大家讨论要不要先做小范围测试，请用这个句型给出理性建议。",
      modelAns: "It makes sense to run a quick pilot first before rolling it out to everyone.",
      drills: [
        { cue: "先确认预算", hint: "confirm the budget first", ans: "It makes sense to confirm the budget first.", keyTokens: ["confirm", "budget"] },
        { cue: "把方案简化一下", hint: "simplify the proposal", ans: "It makes sense to simplify the proposal.", keyTokens: ["simplify", "proposal"] },
        { cue: "提前同步进度", hint: "share the update early", ans: "It makes sense to share the update early.", keyTokens: ["share", "update"] },
        { cue: "再核对一遍数据", hint: "double-check the numbers", ans: "It makes sense to double-check the numbers.", keyTokens: ["double", "numbers"] },
        { cue: "先解决核心问题", hint: "fix the core issue first", ans: "It makes sense to fix the core issue first.", keyTokens: ["fix", "core"] },
        { cue: "留出缓冲时间", hint: "leave some buffer time", ans: "It makes sense to leave some buffer time.", keyTokens: ["leave", "buffer"] }
      ]
    },
    {
      id: "p_depends_on", theme: "观点表达",
      chunk: "It really depends on ...",
      zh: "分情况客观作答",
      slotType: "clause",
      template: "It really depends on {v}",
      skeletonTokens: ["depends", "on"],
      shadowPlain: "It really depends on how much time we can spare this week.",
      scenario: "朋友问你某个工具或方案值不值得入手，请用这个句型分情况给出客观看法。",
      modelAns: "It really depends on how often you plan to use it day to day.",
      drills: [
        { cue: "你平时的使用频率", hint: "how often you use it", ans: "It really depends on how often you use it.", keyTokens: ["often", "use"] },
        { cue: "团队的预算上限", hint: "the team's budget limit", ans: "It really depends on the team's budget limit.", keyTokens: ["budget", "limit"] },
        { cue: "大家的时间安排", hint: "everyone's schedule", ans: "It really depends on everyone's schedule.", keyTokens: ["everyone", "schedule"] },
        { cue: "你最看重哪一点", hint: "what you care about most", ans: "It really depends on what you care about most.", keyTokens: ["care", "most"] },
        { cue: "最终的交付日期", hint: "the final deadline", ans: "It really depends on the final deadline.", keyTokens: ["final", "deadline"] },
        { cue: "现场的实际情况", hint: "the actual situation", ans: "It really depends on the actual situation.", keyTokens: ["actual", "situation"] }
      ]
    }
  ];

  /* -------------------- 0-Token Prosody Annotator -------------------- */
  var WEAK_FORMS = {
    "a": "ə", "an": "ən", "the": "ðə", "to": "tə", "for": "fər", "of": "əv",
    "at": "ət", "from": "frəm", "in": "ɪn", "on": "ɒn", "with": "wɪð", "by": "bə",
    "as": "əz", "than": "ðən", "that": "ðət", "and": "ən", "or": "ər", "but": "bət",
    "if": "ɪf", "so": "sə", "can": "kən", "could": "kəd", "would": "wəd", "should": "ʃəd",
    "must": "məst", "will": "wəl", "shall": "ʃəl", "do": "də", "does": "dəz", "did": "dɪd",
    "am": "əm", "are": "ər", "is": "ɪz", "was": "wəz", "were": "wər", "be": "bi",
    "been": "bɪn", "have": "əv", "has": "əz", "had": "əd", "some": "səm", "there": "ðər",
    "i": "aɪ", "you": "jə", "he": "ɪ", "she": "ʃi", "it": "ɪt", "we": "wi", "they": "ðeɪ",
    "me": "mi", "him": "ɪm", "her": "ər", "us": "əs", "them": "ðəm",
    "my": "mə", "your": "jər", "his": "ɪz", "its": "ɪts", "our": "ɑːr", "their": "ðər",
    "it's": "ɪts", "i'm": "aɪm", "we've": "wiːv", "you're": "jər", "they're": "ðər", "i'll": "aɪl"
  };

  var COMMON_IPA = {
    "wondering": "ˈwʌndərɪŋ", "borrow": "ˈbɑːroʊ", "charger": "ˈtʃɑːrdʒər", "sec": "sek",
    "thing": "θɪŋ", "got": "ɡɑːt", "ship": "ʃɪp", "this": "ðɪs", "before": "bɪˈfɔːr",
    "friday": "ˈfraɪdeɪ", "didn't": "ˈdɪdnt", "don't": "doʊnt", "mean": "miːn", "cut": "kʌt",
    "off": "ɔːf", "just": "dʒʌst", "slipped": "slɪpt", "out": "aʊt", "mind": "maɪnd",
    "opened": "ˈoʊpənd", "window": "ˈwɪndoʊ", "bit": "bɪt", "what": "wʌt", "tell": "tel",
    "main": "meɪn", "bottleneck": "ˈbɑːtlnek", "latency": "ˈleɪtənsi", "not": "nɑːt",
    "like": "laɪk", "swamped": "swɑːmpt", "right": "raɪt", "now": "naʊ", "back": "bæk",
    "meeting": "ˈmiːtɪŋ", "deadline": "ˈdedlaɪn", "notes": "noʊts", "seat": "siːt",
    "push": "pʊʃ", "switch": "swɪtʃ", "leave": "liːv", "early": "ˈɜːrli", "take": "teɪk",
    "look": "lʊk", "extend": "ɪkˈstend", "day": "deɪ", "costs": "kɔːsts", "down": "daʊn",
    "first": "fɜːrst", "figure": "ˈfɪɡjər", "users": "ˈjuːzərz", "actually": "ˈæktʃuəli",
    "need": "niːd", "fix": "fɪks", "bug": "bʌɡ", "keep": "kiːp", "waiting": "ˈweɪtɪŋ",
    "traffic": "ˈtræfɪk", "miss": "mɪs", "message": "ˈmesɪdʒ", "phone": "foʊn", "silent": "ˈsaɪlənt"
  };

  var IRR_PAST = {
    "be": "was", "begin": "began", "break": "broke", "bring": "brought", "build": "built",
    "buy": "bought", "catch": "caught", "choose": "chose", "come": "came", "cost": "cost",
    "cut": "cut", "deal": "dealt", "do": "did", "draw": "drew", "drink": "drank", "drive": "drove",
    "eat": "ate", "fall": "fell", "feel": "felt", "find": "found", "fly": "flew", "forget": "forgot",
    "get": "got", "give": "gave", "go": "went", "grow": "grew", "hang": "hung", "have": "had",
    "hear": "heard", "hide": "hid", "hit": "hit", "hold": "held", "keep": "kept", "know": "knew",
    "leave": "left", "lend": "lent", "let": "let", "lose": "lost", "make": "made", "mean": "meant",
    "meet": "met", "pay": "paid", "put": "put", "read": "read", "run": "ran", "say": "said",
    "see": "saw", "sell": "sold", "send": "sent", "set": "set", "show": "showed", "shut": "shut",
    "sit": "sat", "sleep": "slept", "speak": "spoke", "spend": "spent", "stand": "stood",
    "take": "took", "teach": "taught", "tell": "told", "think": "thought", "throw": "threw",
    "understand": "understood", "win": "won", "write": "wrote"
  };

  function getBridge() { return window.__LD_FSI_BRIDGE__ || null; }

  function cleanIpaRaw(raw) {
    if (!raw) return "";
    var s = String(raw).replace(/<[^>]+>/g, " ");
    var m = s.match(/\/([^\/]{1,42})\//) || s.match(/\[([^\]]{1,42})\]/);
    var out = m ? m[1] : s.split(/[,;；\s]/)[0];
    return String(out || "").replace(/^[\/\[\s]+|[\/\]\s]+$/g, "").trim();
  }

  function lookupWordIpa(word, isWeakPos) {
    var lw = String(word || "").toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, "");
    if (!lw) return { ipa: "", weak: false };
    if (isWeakPos && WEAK_FORMS[lw]) return { ipa: WEAK_FORMS[lw], weak: true };
    var bridge = getBridge();
    if (bridge && typeof bridge.getRecordByWord === "function") {
      var rec = bridge.getRecordByWord(lw);
      if (rec && rec[2]) {
        var c = cleanIpaRaw(rec[2]);
        if (c) return { ipa: c, weak: false };
      }
    }
    if (COMMON_IPA[lw]) return { ipa: COMMON_IPA[lw], weak: false };
    if (WEAK_FORMS[lw]) return { ipa: WEAK_FORMS[lw], weak: true };
    return { ipa: lw, weak: false };
  }

  var VOWEL_IPA_RE = /^[aeiouæɑɒɔəɛɜɪʊʌ]/i;
  var END_VOWEL_IPA_RE = /[aeiouæɑɒɔəɛɜɪʊʌː]$/i;
  var END_ROUND_VOWEL_RE = /(?:uː|oʊ|aʊ|ʊ)$/;
  var END_FRONT_VOWEL_RE = /(?:iː|aɪ|eɪ|ɔɪ|i)$/;
  var PLOSIVE_CHAR_RE = /[pbtdkg]$/i;
  var CONS_START_CHAR_RE = /^[bcdfghjklmnpqrstvwxyz]/i;
  var VOWEL_START_CHAR_RE = /^[aeiou]/i;

  function annotateProsody(sentence) {
    var raw = String(sentence || "").trim();
    if (!raw) return { lineHtml: "", ipaLine: "", stats: { weak: 0, link: 0, elide: 0 } };
    var tokens = raw.split(/\s+/).filter(Boolean);
    var parsed = [];
    var lastContentIdx = -1;

    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      var m = tk.match(/^([^A-Za-z']*)([A-Za-z']+)([^A-Za-z']*)$/);
      var lead = m ? m[1] : "";
      var core = m ? m[2] : tk;
      var trail = m ? m[3] : "";
      var lw = core.toLowerCase();
      var atClauseEnd = i === tokens.length - 1 || /[,.;!?—–]/.test(trail);
      var isWeak = !atClauseEnd && !!WEAK_FORMS[lw] && lw !== "not" && lw.indexOf("n't") === -1;
      var info = lookupWordIpa(core, isWeak);
      if (lw === "the" && isWeak && i + 1 < tokens.length && VOWEL_START_CHAR_RE.test(tokens[i + 1].replace(/^[^A-Za-z]+/, ""))) {
        info.ipa = "ði";
      }
      if (!isWeak && /[A-Za-z]/.test(core)) lastContentIdx = i;
      parsed.push({ lead: lead, core: core, trail: trail, lw: lw, isWeak: isWeak, ipa: info.ipa, atClauseEnd: atClauseEnd });
    }

    var htmlParts = [];
    var ipaParts = [];
    var stats = { weak: 0, link: 0, elide: 0 };

    for (var j = 0; j < parsed.length; j++) {
      var cur = parsed[j];
      var nxt = (j + 1 < parsed.length && !cur.atClauseEnd) ? parsed[j + 1] : null;
      var linkSym = "";
      var ipaLink = " ";
      var isElide = false;
      var assimilated = false;

      if (nxt) {
        if ((cur.lw === "would" || cur.lw === "could" || cur.lw === "did" || cur.lw === "got" || cur.lw === "don't" || cur.lw === "what") && (nxt.lw === "you" || nxt.lw === "your")) {
          linkSym = "‿"; ipaLink = "‿"; assimilated = true; stats.link++;
        } else {
          var curEndsVowel = END_VOWEL_IPA_RE.test(cur.ipa) || /[aeiou]$/i.test(cur.core);
          var nxtStartsVowel = VOWEL_IPA_RE.test(nxt.ipa.replace(/^ˈ/, "")) || (VOWEL_START_CHAR_RE.test(nxt.core) && nxt.lw.indexOf("use") !== 0 && nxt.lw !== "one");
          if (!curEndsVowel && nxtStartsVowel) {
            linkSym = "‿"; ipaLink = "‿"; stats.link++;
          } else if (curEndsVowel && nxtStartsVowel) {
            if (END_ROUND_VOWEL_RE.test(cur.ipa)) { linkSym = "‿ʷ"; ipaLink = "‿ʷ"; stats.link++; }
            else if (END_FRONT_VOWEL_RE.test(cur.ipa)) { linkSym = "‿ʲ"; ipaLink = "‿ʲ"; stats.link++; }
          } else if (PLOSIVE_CHAR_RE.test(cur.core) && CONS_START_CHAR_RE.test(nxt.core) && cur.core.length >= 3) {
            isElide = true; stats.elide++;
          }
        }
      }
      if (cur.isWeak) stats.weak++;
      var wordDisp = esc(cur.core);
      if (isElide) {
        wordDisp = esc(cur.core.slice(0, -1)) + '<span class="sp-elide" title="失去爆破：只做口型不送气">' + esc(cur.core.slice(-1)) + '</span>';
      }
      var cls = cur.isWeak ? "sp-tok-weak" : (j === lastContentIdx ? "sp-tok-nuclear" : "sp-tok-stress");
      var tip = cur.isWeak ? "弱读 /" + cur.ipa + "/" : (j === lastContentIdx ? "句核重音 /" + cur.ipa + "/" : "实词重读 /" + cur.ipa + "/");
      htmlParts.push(
        esc(cur.lead) + '<span class="' + cls + '" title="' + esc(tip) + '">' + wordDisp + '</span>' + esc(cur.trail) +
        (linkSym ? '<span class="sp-link-arc" title="' + (assimilated ? "同化连读" : "连读") + '">' + linkSym + '</span>' : (j < parsed.length - 1 ? " " : ""))
      );
      var curIpaShow = cur.ipa;
      if (assimilated && cur.lw === "would") curIpaShow = "wʊdʒ";
      else if (assimilated && cur.lw === "could") curIpaShow = "kʊdʒ";
      else if (assimilated && cur.lw === "got") curIpaShow = "ɡɑːtʃ";
      ipaParts.push(curIpaShow + (j < parsed.length - 1 ? ipaLink : ""));
    }
    return { lineHtml: htmlParts.join(""), ipaLine: "/" + ipaParts.join("").replace(/\s+/g, " ").trim() + "/", stats: stats };
  }

  /* -------------------- Auto Chunk Extraction -------------------- */
  function toPastVerb(baseVerb, rec) {
    var lv = String(baseVerb || "").toLowerCase();
    if (!lv) return lv;
    if (IRR_PAST[lv]) return IRR_PAST[lv];
    if (rec && Array.isArray(rec[10]) && rec[10][5]) {
      var pm = String(rec[10][5]).replace(/<[^>]+>/g, " ").match(/过去式[：:\s]*([a-zA-Z]+)/);
      if (pm && pm[1]) return pm[1].toLowerCase();
    }
    if (lv.endsWith("e")) return lv + "d";
    if (/[^aeiou]y$/.test(lv)) return lv.slice(0, -1) + "ied";
    return lv + "ed";
  }

  function extractSynonymsFromRec(rec) {
    if (!rec || !Array.isArray(rec[10]) || !rec[10][0]) return [];
    var words = String(rec[10][0]).replace(/<[^>]+>/g, " ").match(/\b[a-zA-Z]{3,18}\b/g) || [];
    var out = [];
    for (var i = 0; i < words.length && out.length < 6; i++) {
      var lw = words[i].toLowerCase();
      if (out.indexOf(lw) === -1 && lw !== String(rec[1] || "").toLowerCase()) out.push(lw);
    }
    return out;
  }

  function normalizeChunkExpr(expr) {
    var s = String(expr || "").trim();
    if (!s || /\b(?:sb\.?|sth\.?|somebody|something|oneself)\b/i.test(s) || /[()\[\]…]/.test(s)) return "";
    s = s.replace(/\bone's\b/gi, "my").replace(/\s+/g, " ").trim();
    var toks = s.split(/\s+/);
    return (toks.length >= 2 && toks.length <= 6) ? s : "";
  }

  function isLikelyBaseVerbStart(expr, rec) {
    var first = expr.split(/\s+/)[0].toLowerCase();
    if (!/^[a-z]{2,}$/.test(first)) return false;
    if (/^(?:a|an|the|in|on|at|for|to|of|by|with|from|as|very|so|too|more|most|much|many|no|not|my|your|his|her|its|our|their)$/.test(first)) return false;
    if (/(?:ing|ed|ly|tion|sion|ment|ness|ity|ful|less|ous|ive|able|ible)$/.test(first) && first !== "bring" && first !== "sing" && first !== "need" && first !== "feed") return false;
    if (rec && rec[4] && /\b(?:v|vt|vi)\./i.test(String(rec[4]))) return true;
    return /^(?:take|make|get|give|put|keep|hold|break|bring|call|carry|check|cut|do|drop|fall|figure|find|fix|follow|go|hand|have|help|hit|join|know|leave|lend|let|look|lose|meet|move|open|pass|pay|pick|play|pull|push|raise|reach|read|run|save|say|see|send|set|share|show|shut|sign|sit|speak|spend|stand|start|stay|step|stop|switch|talk|tell|think|throw|try|turn|use|wait|walk|watch|win|work|write)$/.test(first);
  }

  function _isAdjPhraseFalsePositive(expr) {
    var lo = String(expr || "").toLowerCase().trim();
    // Block adjective phrases like "mature for my age", "proud of ...", "aware of ...", "capable of ..."
    if (/^(?:mature|aware|capable|fond|proud|tired|afraid|sure|keen|full|short|free|worthy|guilty|typical|eager|ready|able|likely|willing|reluctant|grateful|familiar|similar|sensitive|vulnerable|prone|subject|immune|relevant|essential|vital|crucial|critical|responsible|accountable|available|eligible|suitable|compatible|consistent|equivalent|inferior|superior|prior|senior|junior|adjacent|contrary|identical|parallel|proportional)\b/.test(lo)) return true;
    if (/^[a-z]+\s+(?:for|of|to|with|in|at|about)\s+(?:my|your|his|her|our|their|one's)\s+/.test(lo)) return true;
    return false;
  }

  function _stratifiedSample(beforeArr, currentArr, bridge, maxTotal) {
    var half = Math.floor(maxTotal / 2);
    var curPick = currentArr.slice(0, half);
    // Prioritize yellow words in `before` slice, then recent words right before current slice
    var befYellow = [], befRest = [];
    for (var i = beforeArr.length - 1; i >= 0; i--) {
      var r = beforeArr[i];
      if (bridge.isYellow && bridge.isYellow(r)) befYellow.push(r);
      else befRest.push(r);
    }
    var befPick = befYellow.concat(befRest).slice(0, maxTotal - curPick.length);
    // Interleave current and before
    var out = [];
    var len = Math.max(curPick.length, befPick.length);
    for (var k = 0; k < len; k++) {
      if (k < curPick.length) out.push(curPick[k]);
      if (k < befPick.length) out.push(befPick[k]);
    }
    return out;
  }

  function extractAutoDrillsFromRecords(pattern, sourceMode) {
    var bridge = getBridge();
    if (!bridge || sourceMode === "preset") return { drills: [], autoCount: 0, scopeLabel: "精选预设" };
    var prog = (bridge.getProgressRecords ? bridge.getProgressRecords() : null);
    var recs = [];
    var scopeLabel = "当前列表";

    if (sourceMode === "yellow") {
      recs = bridge.getYellowRecords ? bridge.getYellowRecords() : [];
      scopeLabel = "标黄词 (" + recs.length + ")";
    } else if (sourceMode === "learned") {
      recs = bridge.getLearnedRecords ? bridge.getLearnedRecords() : [];
      scopeLabel = "已背词 (" + recs.length + ")";
    } else if (sourceMode === "before" && prog) {
      var bef = prog.before || [];
      if (bef.length) {
        var by = [], br = [];
        for (var bi = bef.length - 1; bi >= 0; bi--) {
          if (bridge.isYellow && bridge.isYellow(bef[bi])) by.push(bef[bi]);
          else br.push(bef[bi]);
        }
        recs = by.concat(br);
        scopeLabel = "区间前 1~" + (prog.start - 1) + " (" + bef.length + ")";
      } else {
        recs = prog.current || [];
        scopeLabel = "当前区间 1~" + prog.end + " (" + recs.length + ")";
      }
    } else if (sourceMode === "upto" && prog) {
      recs = (prog.before && prog.before.length)
        ? _stratifiedSample(prog.before, prog.current || [], bridge, 260)
        : (prog.current || []);
      scopeLabel = "截至第 " + prog.end + " 词 (" + (prog.upto ? prog.upto.length : recs.length) + ")";
    } else {
      recs = bridge.getVisibleRecords ? bridge.getVisibleRecords() : [];
      scopeLabel = (bridge.getScopeLabel ? bridge.getScopeLabel() : "当前区间") + " (" + recs.length + ")";
    }

    if (!recs.length) return { drills: [], autoCount: 0, scopeLabel: scopeLabel };
    var dMode = state.drillMode || "hybrid";
    var pool = recs.slice(0, 260);
    var candidates = [];
    var seen = Object.create(null);

    // Pure natural sentence mode OR hybrid natural examples
    if ((dMode === "natural" || dMode === "hybrid") && bridge.extractExampleFromRec) {
      var natCap = dMode === "natural" ? 40 : 18;
      for (var ni = 0; ni < pool.length && candidates.length < natCap; ni++) {
        var nrec = pool[ni];
        if (!nrec || !nrec[1]) continue;
        var ex = bridge.extractExampleFromRec(nrec);
        if (!ex || !ex.en || !ex.zh) continue;
        var ek = ex.en.toLowerCase();
        if (seen[ek]) continue;
        seen[ek] = 1;
        candidates.push({
          expr: ex.en,
          mean: ex.zh,
          srcWord: String(nrec[1]).trim(),
          badge: "自然原句",
          priority: (dMode === "natural" ? 120 : 85) + (bridge.isYellow && bridge.isYellow(nrec) ? 15 : 0),
          syns: extractSynonymsFromRec(nrec),
          rec: nrec,
          isNaturalSent: true
        });
      }
      if (dMode === "natural") {
        var natDrills = candidates.slice(0, Math.max(state.targetRounds, 12)).map(function (item) {
          var keys = item.expr.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4);
          return { cue: item.mean, hint: item.expr, keys: keys, ans: item.expr, srcWord: item.srcWord, badge: item.badge, syns: item.syns, isNaturalSent: true };
        });
        return { drills: natDrills, autoCount: natDrills.length, scopeLabel: scopeLabel };
      }
    }

    if (pattern.slotType === "dual") {
      if (candidates.length) {
        var dualNat = candidates.slice(0, Math.max(state.targetRounds, 12)).map(function (item) {
          var keys = item.expr.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4);
          return { cue: item.mean, hint: item.expr, keys: keys, ans: item.expr, srcWord: item.srcWord, badge: item.badge, syns: item.syns, isNaturalSent: true };
        });
        return { drills: dualNat, autoCount: dualNat.length, scopeLabel: scopeLabel };
      }
      return { drills: [], autoCount: 0, scopeLabel: scopeLabel };
    }

    for (var i = 0; i < pool.length && candidates.length < 40; i++) {
      var rec = pool[i];
      if (!rec || !rec[1]) continue;
      var word = String(rec[1]).trim();
      var syns = extractSynonymsFromRec(rec);

      var spReg = bridge.getSpokenReg ? bridge.getSpokenReg(word) : null;
      if (spReg && pattern.slotType !== "clause") {
        var spList = Array.isArray(spReg) ? spReg : (Array.isArray(spReg.items) ? spReg.items : (Array.isArray(spReg.spoken) ? spReg.spoken : []));
        for (var si = 0; si < spList.length && si < 2; si++) {
          var sObj = spList[si];
          var sExpr = normalizeChunkExpr(typeof sObj === "string" ? sObj : (sObj && (sObj.en || sObj.expr || sObj.phrase || sObj.w)));
          if (!sExpr || seen[sExpr.toLowerCase()] || !isLikelyBaseVerbStart(sExpr, rec) || _isAdjPhraseFalsePositive(sExpr)) continue;
          seen[sExpr.toLowerCase()] = 1;
          var sMean = (sObj && (sObj.zh || sObj.mean || sObj.cn)) || String(rec[4] || "").replace(/<[^>]+>/g, " ").trim().slice(0, 22);
          candidates.push({ expr: sExpr, mean: sMean, srcWord: word, badge: "口语平替", priority: 100, syns: syns, rec: rec });
        }
      }

      var collocs = bridge.parseCollocs ? bridge.parseCollocs(rec) : [];
      for (var ci = 0; ci < collocs.length; ci++) {
        var c = collocs[ci];
        if (!c || !c.expr || !c.mean) continue;
        var cat = String(c.cat || "");
        if (pattern.slotType === "clause") { if (cat !== "主谓") continue; }
        else { if (!/^(?:动宾|短语动词|动词搭配)$/.test(cat)) continue; }
        var clean = normalizeChunkExpr(c.expr);
        if (!clean || seen[clean.toLowerCase()]) continue;
        if (pattern.slotType !== "clause" && (!isLikelyBaseVerbStart(clean, rec) || _isAdjPhraseFalsePositive(clean))) continue;
        seen[clean.toLowerCase()] = 1;
        candidates.push({ expr: clean, mean: c.mean, srcWord: word, badge: cat, priority: (c.bold ? 60 : 20) + (c.tier || 0) * 15, syns: syns, rec: rec });
        if (candidates.length >= 40) break;
      }
    }

    candidates.sort(function (a, b) { return b.priority - a.priority; });
    var drills = candidates.slice(0, Math.max(state.targetRounds, 12)).map(function (item) {
      if (item.isNaturalSent) {
        var nKeys = item.expr.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4);
        return { cue: item.mean, hint: item.expr, keys: nKeys, ans: item.expr, srcWord: item.srcWord, badge: item.badge, syns: item.syns, isNaturalSent: true };
      }
      var phrase = item.expr;
      if (pattern.slotType === "vp_past") {
        var toks = phrase.split(/\s+/);
        toks[0] = toPastVerb(toks[0], item.rec);
        phrase = toks.join(" ");
      }
      var keyToks = phrase.toLowerCase().split(/\s+/).filter(function (t) {
        return t.length >= 3 && !/^(?:the|and|for|with|into|onto|from|that|this|your|my|our)$/.test(t);
      }).slice(0, 3);
      return {
        cue: item.mean, hint: phrase, keys: keyToks, synKeys: item.syns || [],
        ans: pattern.prefix + " " + phrase + (pattern.suffix || "."),
        srcWord: item.srcWord, srcBadge: item.badge
      };
    });
    return { drills: drills, autoCount: drills.length, scopeLabel: scopeLabel };
  }

  /* -------------------- Storage & SRS -------------------- */
  var BUILTIN_PATTERNS = PATTERNS.map(function (p) { return Object.assign({}, p, { _builtin: true }); });

  function loadCustomStore() {
    var fallback = {
      themes: DEFAULT_THEME_META.map(function (t) { return Object.assign({}, t); }),
      renamedMap: {},
      customPatterns: []
    };
    try {
      var raw = localStorage.getItem(LS_CUSTOM);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      if (!Array.isArray(parsed.themes) || !parsed.themes.length) parsed.themes = fallback.themes;
      if (!parsed.renamedMap || typeof parsed.renamedMap !== "object") parsed.renamedMap = {};
      if (!Array.isArray(parsed.customPatterns)) parsed.customPatterns = [];
      return parsed;
    } catch (_) {
      return fallback;
    }
  }

  function saveCustomStore(store) {
    try { localStorage.setItem(LS_CUSTOM, JSON.stringify(store)); } catch (_) {}
  }

  function syncPatternsFromStore() {
    var store = loadCustomStore();
    var rmap = store.renamedMap || {};
    var merged = [];
    for (var i = 0; i < BUILTIN_PATTERNS.length; i++) {
      var bp = BUILTIN_PATTERNS[i];
      var copy = Object.assign({}, bp);
      if (rmap[bp.theme]) copy.theme = rmap[bp.theme];
      merged.push(copy);
    }
    for (var j = 0; j < store.customPatterns.length; j++) {
      var cp = store.customPatterns[j];
      if (!cp || !cp.id) continue;
      merged.push(Object.assign({}, cp, { _custom: true }));
    }
    PATTERNS.length = 0;
    for (var k = 0; k < merged.length; k++) PATTERNS.push(merged[k]);
    if (state && state.patternIdx >= PATTERNS.length) state.patternIdx = Math.max(0, PATTERNS.length - 1);
    return store;
  }

  function loadSrs() {
    try {
      var obj = JSON.parse(localStorage.getItem(LS_FSI_SRS) || "null");
      if (obj && typeof obj === "object") {
        obj.items = obj.items || {};
        obj.stats = obj.stats || { totalDrills: 0, zeroTokenHits: 0, aiCalls: 0, rtSumMs: 0, rtCount: 0, sessions: 0 };
        obj.drafts = obj.drafts || [];
        return obj;
      }
    } catch (_) {}
    return { items: {}, stats: { totalDrills: 0, zeroTokenHits: 0, aiCalls: 0, rtSumMs: 0, rtCount: 0, sessions: 0 }, drafts: [] };
  }

  function saveSrs(data) {
    try { localStorage.setItem(LS_FSI_SRS, JSON.stringify(data)); } catch (_) {}
    updateDueBadge();
  }

  function markYellowWord(word) {
    var w = String(word || "").trim().toLowerCase();
    if (!w) return false;
    try {
      var obj = JSON.parse(localStorage.getItem(LS_YELLOW) || "{}") || {};
      if (Array.isArray(obj)) { if (obj.indexOf(w) === -1) obj.push(w); }
      else { obj[w] = true; }
      localStorage.setItem(LS_YELLOW, JSON.stringify(obj));
      return true;
    } catch (_) { return false; }
  }

  function getAiCfg() {
    try { return JSON.parse(localStorage.getItem(LS_AI_CFG) || "null"); } catch (_) { return null; }
  }

  function getAccentLang() {
    try {
      var a = localStorage.getItem(LS_ACCENT);
      if ((a && a.toLowerCase().indexOf("uk") !== -1) || a === "gb" || a === "en-GB") return "en-GB";
    } catch (_) {}
    return "en-US";
  }

  function getDuePatterns(srs) {
    var now = Date.now();
    return PATTERNS.filter(function (p) { var r = srs.items[p.id]; return r && r.nextDue && r.nextDue <= now; });
  }

  function updateDueBadge() {
    var badge = document.getElementById("speakDueBadge");
    if (!badge) return;
    var due = getDuePatterns(loadSrs()).length;
    badge.textContent = String(due);
    badge.style.display = due > 0 ? "inline-block" : "none";
  }

  var PRACTICE_CFG_KEY = "ld_practice_cfg_v1";
  var VALID_SOURCES = ["upto", "before", "auto", "yellow", "learned", "preset"];
  var VALID_DRILL_MODES = ["hybrid", "natural", "strict_slot"];
  var VALID_ROUNDS = [6, 10, 15, 20];
  function loadPracticeCfg() {
    var def = { sourceMode: "upto", drillMode: "hybrid", targetRounds: 6, timerLimitSec: 0, showProsody: true, showNav: true };
    try {
      var raw = JSON.parse(localStorage.getItem(PRACTICE_CFG_KEY) || "null");
      if (raw && typeof raw === "object") {
        if (VALID_SOURCES.indexOf(raw.sourceMode) !== -1) def.sourceMode = raw.sourceMode;
        if (VALID_DRILL_MODES.indexOf(raw.drillMode) !== -1) def.drillMode = raw.drillMode;
        if (VALID_ROUNDS.indexOf(raw.targetRounds) !== -1) def.targetRounds = raw.targetRounds;
        if (typeof raw.timerLimitSec === "number" && [0, 3, 5].indexOf(raw.timerLimitSec) !== -1) def.timerLimitSec = raw.timerLimitSec;
        if (typeof raw.showProsody === "boolean") def.showProsody = raw.showProsody;
        if (typeof raw.showNav === "boolean") def.showNav = raw.showNav;
      }
    } catch (_) {}
    return def;
  }
  function applyPracticeCfg(cfg) {
    var c = cfg || loadPracticeCfg();
    var changedQueue = (c.sourceMode && c.sourceMode !== state.sourceMode)
      || (c.drillMode && c.drillMode !== state.drillMode)
      || (c.targetRounds && c.targetRounds !== state.targetRounds);
    if (c.sourceMode && VALID_SOURCES.indexOf(c.sourceMode) !== -1) state.sourceMode = c.sourceMode;
    if (c.drillMode && VALID_DRILL_MODES.indexOf(c.drillMode) !== -1) state.drillMode = c.drillMode;
    if (c.targetRounds && VALID_ROUNDS.indexOf(c.targetRounds) !== -1) state.targetRounds = c.targetRounds;
    if (typeof c.timerLimitSec === "number") {
      state.timerLimitSec = c.timerLimitSec;
      state.timerLimitMs = c.timerLimitSec > 0 ? c.timerLimitSec * 1000 : 0;
    }
    if (typeof c.showProsody === "boolean") state.showProsody = c.showProsody;
    if (typeof c.showNav === "boolean") state.showNav = c.showNav;
    if (state.open) {
      if (changedQueue) {
        stopTimersAndMic();
        buildDrillQueue(PATTERNS[state.patternIdx]);
      }
      renderStage();
    }
  }

  /* -------------------- Runtime State -------------------- */
  var state = {
    open: false,
    subMode: "drill", // drill (操练：含回音热身+3秒替换) | shadow (影子跟读+韵律谱) | output (情境输出)
    drillPhase: "drill", // echo | drill
    sourceMode: "upto", // upto | before | auto | yellow | learned | preset
    drillMode: "hybrid", // hybrid | natural | strict_slot
    timerLimitSec: 0,
    showProsody: true,
    drillLoop: false,
    echoPause: true,
    aiSwapping: false,
    aiDailyPackLoading: false,
    showKbInput: false,
    showCustomShadow: false,
    showNav: true,
    expandedThemes: { "日常社交": true, "职场沟通": true, "委婉协商": false, "观点表达": false },
    showToolsDrawer: false,
    patternIdx: 0,
    targetRounds: 6,
    drillQueue: [],
    autoMatchedCount: 0,
    activeScopeLabel: "当前列表",
    drillPos: 0,
    drillPass: 0,
    drillStreak: 0,
    timerRunning: false,
    timerStartMs: 0,
    timerRaf: 0,
    timerLimitMs: 3000,
    lastFeedback: null,
    echoPhase: "idle",
    echoTimer: 0,
    shadowRate: 1.0,
    shadowLoop: false,
    customShadowText: "",
    customAudioUrl: "",
    customAudioName: "",
    customAudioEl: null,
    vadActive: false,
    vadStream: null,
    vadCtx: null,
    vadRaf: 0,
    srInstance: null,
    srLastText: "",
    mediaRecorder: null,
    mediaChunks: [],
    asrLoading: false,
    asrResult: null,
    outputDraft: "",
    outputReview: null,
    outputLoading: false,
    showAiPasteBox: false,
    modeMenuOpen: false,
    aiPasteMode: "",
    toastMsg: "",
    isSpeaking: false,
    speakSeq: 0,
    speakLoopTimer: 0,
    speakWatchdog: 0,
    speakDelayTimer: 0,
    activeUtterance: null,
    ttsAudioEl: null,
    quickView: "all",
    modal: null
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function normText(s) {
    return String(s || "").toLowerCase()
      .replace(/['’]m\b/g, " am").replace(/['’]re\b/g, " are").replace(/['’]ve\b/g, " have")
      .replace(/['’]ll\b/g, " will").replace(/n['’]t\b/g, " not").replace(/['’]s\b/g, " is")
      .replace(/gonna\b/g, "going to").replace(/wanna\b/g, "want to").replace(/gotta\b/g, "got to")
      .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function evaluateLocalFuzzy(userText, pattern, item) {
    var u = normText(userText);
    if (!u) return { ok: false, reason: "请开口或输入完整句子" };
    var skHits = 0;
    for (var i = 0; i < pattern.skeleton.length; i++) {
      var tk = normText(pattern.skeleton[i]);
      if (tk && u.indexOf(tk) !== -1) skHits++;
    }
    var skNeed = Math.max(2, pattern.skeleton.length - 1);
    var keyHits = 0;
    var keys = item.keys || [];
    for (var j = 0; j < keys.length; j++) { if (u.indexOf(normText(keys[j])) !== -1) keyHits++; }
    var synHit = false;
    var syns = item.synKeys || [];
    for (var k = 0; k < syns.length; k++) { if (u.indexOf(normText(syns[k])) !== -1) { synHit = true; break; } }
    if (skHits >= skNeed && (keys.length === 0 || keyHits >= 1 || synHit)) {
      return { ok: true, reason: synHit && keyHits === 0 ? "语块与同义表达命中" : "反应迅速，语块命中" };
    }
    if (skHits < skNeed) return { ok: false, reason: "请套用核心句型「" + pattern.chunk + "」" };
    return { ok: false, reason: "漏了替换词：" + item.hint };
  }

  /* -------------------- Audio / VAD / Countdown -------------------- */
  var _cachedVoices = [];
  var _voicesInited = false;
  var _warmAudioCtx = null;

  function _refreshVoices() {
    try {
      if (window.speechSynthesis && window.speechSynthesis.getVoices) {
        _cachedVoices = window.speechSynthesis.getVoices() || [];
      }
    } catch (_) {}
  }

  function _ensureVoicesInit() {
    if (_voicesInited || !("speechSynthesis" in window)) return;
    _voicesInited = true;
    _refreshVoices();
    try {
      if ("onvoiceschanged" in window.speechSynthesis) {
        window.speechSynthesis.addEventListener("voiceschanged", _refreshVoices);
      }
    } catch (_) {}
  }

  function _pickBestVoice(lang) {
    _ensureVoicesInit();
    if (!_cachedVoices.length) _refreshVoices();
    var target = (lang || "en-US").toLowerCase();
    var localExact = null, anyExact = null, localEn = null, anyEn = null;
    for (var i = 0; i < _cachedVoices.length; i++) {
      var v = _cachedVoices[i];
      var vl = (v.lang || "").toLowerCase();
      if (vl === target || vl.indexOf(target) === 0) {
        if (v.localService && !localExact) localExact = v;
        if (!anyExact) anyExact = v;
      } else if (vl.indexOf("en") === 0) {
        if (v.localService && !localEn) localEn = v;
        if (!anyEn) anyEn = v;
      }
    }
    return localExact || localEn || anyExact || anyEn || null;
  }

  function _keepAudioWarm() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_warmAudioCtx) {
        _warmAudioCtx = new AC();
        var osc = _warmAudioCtx.createOscillator();
        var gain = _warmAudioCtx.createGain();
        gain.gain.value = 0.00001;
        osc.frequency.value = 1;
        osc.connect(gain);
        gain.connect(_warmAudioCtx.destination);
        osc.start();
      } else if (_warmAudioCtx.state === "suspended") {
        _warmAudioCtx.resume().catch(function () {});
      }
    } catch (_) {}
  }


  /* -------------------- Native Audio Engine (Local Clips + Listen Library) -------------------- */
  var SP_AUDIO_DB = "ld_speaking_audio_v1";
  var _spAudioDbP = null;
  var _spAudioUrlCache = Object.create(null);
  var _spNativeAudioEl = null;
  var _spNativeStopTimer = 0;

  function _openSpAudioDb() {
    if (_spAudioDbP) return _spAudioDbP;
    _spAudioDbP = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = indexedDB.open(SP_AUDIO_DB, 1);
        req.onupgradeneeded = function (e) {
          var d = e.target.result;
          if (!d.objectStoreNames.contains("clips")) d.createObjectStore("clips", { keyPath: "id" });
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
    return _spAudioDbP;
  }

  function spSaveAudioClip(id, blob, name) {
    return _openSpAudioDb().then(function (db) {
      if (!db || !blob) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction("clips", "readwrite");
          tx.objectStore("clips").put({ id: String(id), blob: blob, name: String(name || ""), ts: Date.now() });
          tx.oncomplete = function () {
            try { delete _spAudioUrlCache["local:" + id]; } catch (_) {}
            resolve(true);
          };
          tx.onerror = function () { resolve(false); };
        } catch (_) { resolve(false); }
      });
    });
  }

  function _readListenBlobById(id) {
    return new Promise(function (resolve) {
      if (!window.indexedDB || !id) { resolve(null); return; }
      try {
        var req = indexedDB.open("ld_listen_media_db_v1");
        req.onsuccess = function () {
          var db = req.result;
          if (!db || !db.objectStoreNames.contains("blobs")) { try { db && db.close(); } catch (_) {} resolve(null); return; }
          try {
            var tx = db.transaction("blobs", "readonly");
            var g = tx.objectStore("blobs").get(String(id));
            g.onsuccess = function () {
              var rec = g.result;
              var b = rec ? (rec.blob || rec.file || rec.data || (rec instanceof Blob ? rec : null)) : null;
              try { db.close(); } catch (_) {}
              resolve(b || null);
            };
            g.onerror = function () { try { db.close(); } catch (_) {} resolve(null); };
          } catch (_) { try { db.close(); } catch (_) {} resolve(null); }
        };
        req.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
  }

  function spGetAudioObjectUrl(audioSource, audioId) {
    if (!audioId) return Promise.resolve(null);
    var src = audioSource || "local";
    var key = src + ":" + audioId;
    if (_spAudioUrlCache[key]) return Promise.resolve(_spAudioUrlCache[key]);
    var p = (src === "listen")
      ? _readListenBlobById(audioId)
      : _openSpAudioDb().then(function (db) {
          if (!db) return null;
          return new Promise(function (resolve) {
            try {
              var tx = db.transaction("clips", "readonly");
              var g = tx.objectStore("clips").get(String(audioId));
              g.onsuccess = function () { resolve(g.result && g.result.blob ? g.result.blob : null); };
              g.onerror = function () { resolve(null); };
            } catch (_) { resolve(null); }
          });
        });
    return p.then(function (blob) {
      if (!blob) return null;
      var u = URL.createObjectURL(blob);
      _spAudioUrlCache[key] = u;
      return u;
    });
  }

  function fmtSec(sec) {
    var s = Math.max(0, Number(sec) || 0);
    var m = Math.floor(s / 60);
    var r = Math.floor(s % 60);
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function _parseSubTimeToSec(ts) {
    var m = String(ts || "").trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?/);
    if (!m) return 0;
    var h = m[1] ? parseInt(m[1], 10) : 0;
    var mi = parseInt(m[2], 10) || 0;
    var se = parseInt(m[3], 10) || 0;
    var ms = m[4] ? parseInt((m[4] + "00").slice(0, 3), 10) : 0;
    return h * 3600 + mi * 60 + se + ms / 1000;
  }

  function parseSubtitleFile(rawText) {
    var txt = String(rawText || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
    if (!txt) return [];
    var out = [];
    if (/^\[\d{1,2}:\d{2}/m.test(txt) && txt.indexOf("-->") === -1) {
      var lrcLines = txt.split("\n");
      var rawLrc = [];
      for (var i = 0; i < lrcLines.length; i++) {
        var lm = lrcLines[i].match(/^\[(\d{1,2}:\d{2}(?:\.\d{1,3})?)\]\s*(.+)$/);
        if (lm) rawLrc.push({ start: _parseSubTimeToSec(lm[1]), text: lm[2].trim() });
      }
      for (var j = 0; j < rawLrc.length; j++) {
        var endT = (j + 1 < rawLrc.length) ? rawLrc[j + 1].start : (rawLrc[j].start + 4);
        var parts = rawLrc[j].text.split(/\s*[|｜\/]\s*/);
        var enL = parts[0] || "";
        var zhL = parts[1] || "";
        if (/[A-Za-z]{2,}/.test(enL)) out.push({ en: enL, zh: zhL, start: rawLrc[j].start, end: endT });
      }
      return out;
    }
    var blocks = txt.replace(/^WEBVTT[^\n]*\n+/i, "").split(/\n\s*\n/);
    for (var b = 0; b < blocks.length; b++) {
      var lines = blocks[b].split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
      var timeIdx = -1;
      for (var li = 0; li < lines.length; li++) {
        if (lines[li].indexOf("-->") !== -1) { timeIdx = li; break; }
      }
      if (timeIdx === -1) continue;
      var tm = lines[timeIdx].split("-->");
      var st = _parseSubTimeToSec(tm[0]);
      var enTime = _parseSubTimeToSec((tm[1] || "").split(/\s+/)[0]);
      var textLines = lines.slice(timeIdx + 1).map(function (x) { return x.replace(/<[^>]+>/g, "").trim(); }).filter(Boolean);
      if (!textLines.length) continue;
      var enLines = [], zhLines = [];
      for (var ti = 0; ti < textLines.length; ti++) {
        var hasEn = /[A-Za-z]{2,}/.test(textLines[ti]);
        var hasZh = /[\u4e00-\u9fa5]/.test(textLines[ti]);
        if (hasZh && !hasEn) zhLines.push(textLines[ti]);
        else enLines.push(textLines[ti]);
      }
      var enStr = enLines.join(" ").trim();
      var zhStr = zhLines.join(" ").trim();
      if (enStr) out.push({ en: enStr, zh: zhStr, start: st, end: enTime });
    }
    return out;
  }

  function getPatternAudioSpec(pat, drillItem) {
    if (drillItem && drillItem.audioId) {
      return { source: drillItem.audioSource || "local", id: drillItem.audioId, start: drillItem.audioStart || 0, end: drillItem.audioEnd || 0, name: drillItem.audioName || "" };
    }
    if (pat && pat.audioId) {
      return { source: pat.audioSource || "local", id: pat.audioId, start: pat.audioStart || 0, end: pat.audioEnd || 0, name: pat.audioName || "" };
    }
    var st = loadCustomStore();
    var ov = st && st.audioOverrides && pat && pat.id ? st.audioOverrides[pat.id] : null;
    if (ov && ov.audioId) {
      return { source: ov.audioSource || "local", id: ov.audioId, start: ov.audioStart || 0, end: ov.audioEnd || 0, name: ov.audioName || "" };
    }
    return null;
  }

  function playAudioForItem(audioSpec, fallbackText, rate, onEnd) {
    if (!audioSpec || !audioSpec.id) {
      speakText(fallbackText, rate, onEnd);
      return;
    }
    stopSpeaking();
    state.isSpeaking = true;
    var seq = state.speakSeq;
    var r = Math.max(0.5, Math.min(2.0, rate || 1.0));
    renderStage();
    spGetAudioObjectUrl(audioSpec.source, audioSpec.id).then(function (url) {
      if (seq !== state.speakSeq) return;
      if (!url) {
        speakText(fallbackText, r, onEnd);
        return;
      }
      if (!_spNativeAudioEl) _spNativeAudioEl = new Audio();
      var a = _spNativeAudioEl;
      a.pause();
      if (a.src !== url) a.src = url;
      a.playbackRate = r;
      var stSec = Math.max(0, Number(audioSpec.start) || 0);
      var enSec = Math.max(0, Number(audioSpec.end) || 0);
      var finished = false;
      function finishNative() {
        if (finished || seq !== state.speakSeq) return;
        finished = true;
        if (_spNativeStopTimer) { clearInterval(_spNativeStopTimer); _spNativeStopTimer = 0; }
        a.onended = null; a.onerror = null;
        try { a.pause(); } catch (_) {}
        state.isSpeaking = false;
        renderStage();
        if (typeof onEnd === "function") onEnd();
      }
      a.onended = finishNative;
      a.onerror = function () {
        if (seq !== state.speakSeq) return;
        if (_spNativeStopTimer) { clearInterval(_spNativeStopTimer); _spNativeStopTimer = 0; }
        speakText(fallbackText, r, onEnd);
      };
      var startPlay = function () {
        if (seq !== state.speakSeq) return;
        try { if (stSec > 0) a.currentTime = stSec; else a.currentTime = 0; } catch (_) {}
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { speakText(fallbackText, r, onEnd); });
        if (enSec > stSec + 0.08) {
          _spNativeStopTimer = setInterval(function () {
            if (seq !== state.speakSeq) { clearInterval(_spNativeStopTimer); _spNativeStopTimer = 0; return; }
            if (a.currentTime >= enSec) finishNative();
          }, 40);
        }
      };
      if (a.readyState >= 1) startPlay();
      else a.onloadedmetadata = function () { a.onloadedmetadata = null; startPlay(); };
    });
  }

  function bindLocalAudioToCurrentPattern(file) {
    var pat = PATTERNS[state.patternIdx];
    if (!pat || !file) return;
    var clipId = "sp_clip_" + Date.now() + "_" + Math.floor(Math.random() * 999);
    spSaveAudioClip(clipId, file, file.name).then(function (ok) {
      if (!ok) return;
      var store = loadCustomStore();
      store.audioOverrides = store.audioOverrides || {};
      var meta = { audioSource: "local", audioId: clipId, audioStart: 0, audioEnd: 0, audioName: file.name };
      store.audioOverrides[pat.id] = meta;
      if (pat._custom) {
        for (var i = 0; i < store.customPatterns.length; i++) {
          if (store.customPatterns[i].id === pat.id) {
            Object.assign(store.customPatterns[i], meta);
            break;
          }
        }
      }
      saveCustomStore(store);
      Object.assign(pat, meta);
      renderStage();
      var b = window.__LD_SENT_BRIDGE__;
      if (b && typeof b.toast === "function") b.toast("已为当前句绑定原声：" + file.name);
    });
  }

  function stopSpeaking() {
    state.speakSeq++;
    state.isSpeaking = false;
    state.activeUtterance = null;
    if (state.speakLoopTimer) { clearTimeout(state.speakLoopTimer); state.speakLoopTimer = 0; }
    if (state.speakWatchdog) { clearTimeout(state.speakWatchdog); state.speakWatchdog = 0; }
    if (state.speakDelayTimer) { clearTimeout(state.speakDelayTimer); state.speakDelayTimer = 0; }
    if (_spNativeStopTimer) { clearInterval(_spNativeStopTimer); _spNativeStopTimer = 0; }
    if (_spNativeAudioEl) { try { _spNativeAudioEl.onended = null; _spNativeAudioEl.onerror = null; _spNativeAudioEl.pause(); } catch (_) {} }
    if (state.ttsAudioEl) {
      try {
        state.ttsAudioEl.onended = null;
        state.ttsAudioEl.onerror = null;
        state.ttsAudioEl.pause();
      } catch (_) {}
    }
    try {
      if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function stopTimersAndMic() {
    state.timerRunning = false;
    if (state.timerRaf) { cancelAnimationFrame(state.timerRaf); state.timerRaf = 0; }
    if (state.echoTimer) { clearTimeout(state.echoTimer); state.echoTimer = 0; }
    stopSpeaking();
    stopMicVad();
  }

  function getCurrentDrillAns() {
    if (state.step === 2 || state.tab === "shadow") {
      var pat = PATTERNS && PATTERNS[state.patternIdx];
      if (pat && pat.shadowPlain) return String(pat.shadowPlain);
    }
    var cur = state.drillQueue && state.drillQueue[state.drillPos];
    if (cur && cur.item && cur.item.ans) return String(cur.item.ans);
    var pat2 = PATTERNS && PATTERNS[state.patternIdx];
    return (pat2 && pat2.shadowPlain) ? String(pat2.shadowPlain) : "";
  }

  function renderAsrPanelHtml(res, loading) {
    if (state.vadActive) {
      var liveTxt = state.srLastText ? ('<div class="sp-asr-diff">' + esc(state.srLastText) + '</div>') : '';
      return '<div class="sp-asr-panel" id="spAsrPanel"><div class="sp-asr-scores"><span style="color:#e11d48;font-weight:700;">● 正在录音…</span><span>大声朗读后，再点下方红色按钮立即评分</span></div>' + liveTxt + '</div>';
    }
    if (loading) {
      return '<div class="sp-asr-panel" id="spAsrPanel"><div class="sp-asr-scores"><span>正在进行口语语音识别与发音评估…</span></div></div>';
    }
    if (!res) return "";
    var wordsHtml = (Array.isArray(res.words) ? res.words : []).map(function (w) {
      if (w.status === "ok") return '<span class="sp-asr-w-ok">' + esc(w.ref) + '</span>';
      if (w.status === "low_conf") return '<span class="sp-asr-w-low" title="发音偏模糊 · 置信度 ' + Math.round((w.conf || 0) * 100) + '%">' + esc(w.ref) + '</span>';
      if (w.status === "typo") return '<span class="sp-asr-w-typo" title="识别为 ' + esc(w.hyp) + '"><s>' + esc(w.hyp) + '</s>→' + esc(w.ref) + '</span>';
      if (w.status === "extra") return '<span class="sp-asr-w-extra" title="多读词">' + esc(w.hyp) + '</span>';
      return '<span class="sp-asr-w-miss" title="漏读词">' + esc(w.ref) + '</span>';
    }).join(" ");
    var ipaHtml = res.heard_ipa ? '<div class="sp-asr-ipa">实测音素 (IPA): /' + esc(res.heard_ipa) + '/</div>' : "";
    var wpmText = res.wpm ? (' · 语速 ' + res.wpm + ' wpm') : "";
    return '<div class="sp-asr-panel" id="spAsrPanel">'
      + '<div class="sp-asr-scores">'
      +   '<span class="sp-asr-total">总分 ' + esc(res.overall_score) + '</span>'
      +   '<span>准确 ' + esc(res.accuracy_score) + '% · 完整 ' + esc(res.completeness_score) + '%' + wpmText + '</span>'
      +   '<span class="sp-asr-engine">' + esc(res.engine || "asr") + '</span>'
      + '</div>'
      + '<div class="sp-asr-diff">' + (wordsHtml || esc(res.transcript || "未检测到有效语音")) + '</div>'
      + ipaHtml
      + '</div>';
  }

  async function assessAudioBlob(blob, refAns, opts) {
    var env = window.__LD_ENV__;
    if (!env || typeof env.assessSpeech !== "function") return null;
    state.asrLoading = true;
    state.asrResult = null;
    renderStage();
    try {
      var res = await env.assessSpeech(blob, refAns || getCurrentDrillAns(), opts || {
        accent: (typeof getAccentLang === "function" && getAccentLang().indexOf("GB") !== -1) ? "uk" : "us",
        transcriptHint: state.srLastText || ""
      });
      state.asrResult = res;
      state.asrLoading = false;
      var inp = document.getElementById("spDrillInput");
      if (inp && res && res.transcript) inp.value = res.transcript;
      renderStage();
      return res;
    } catch (e) {
      state.asrLoading = false;
      renderStage();
      return null;
    }
  }

  function stopMicVad() {
    state.vadActive = false;
    if (state.vadRaf) { cancelAnimationFrame(state.vadRaf); state.vadRaf = 0; }
    if (state.mediaRecorder && state.mediaRecorder.state !== "inactive") {
      try { state.mediaRecorder.stop(); } catch (_) {}
    }
    state.mediaRecorder = null;
    if (state.srInstance) { try { state.srInstance.stop(); } catch (_) {} state.srInstance = null; }
    if (state.vadStream) { try { state.vadStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {} state.vadStream = null; }
    if (state.vadCtx) { try { state.vadCtx.close(); } catch (_) {} state.vadCtx = null; }
  }

  function _playOnlineTts(text, lang, rate, seq, onEnd) {
    if (seq !== state.speakSeq) return;
    try {
      var type = (lang === "en-GB") ? "1" : "2";
      var url = "https://dict.youdao.com/dictvoice?audio=" + encodeURIComponent(text) + "&type=" + type;
      if (!state.ttsAudioEl) state.ttsAudioEl = new Audio();
      var el = state.ttsAudioEl;
      el.onended = function () {
        if (seq !== state.speakSeq) return;
        state.isSpeaking = false;
        renderStage();
        if (typeof onEnd === "function") onEnd();
      };
      function fallbackBrowserSpeak() {
        if (seq !== state.speakSeq) return;
        var spoke = false;
        if (window.__LD_ENV__ && typeof window.__LD_ENV__.speakFallback === "function") {
          spoke = window.__LD_ENV__.speakFallback(text, lang === "en-GB" ? "uk" : "us");
        }
        state.isSpeaking = false;
        if (!spoke) {
          state.toastMsg = "请再点一次播放键以启用发声";
          _notifyToast(state.toastMsg);
        }
        renderStage();
        if (typeof onEnd === "function") onEnd();
      }
      el.onerror = fallbackBrowserSpeak;
      el.src = url;
      el.playbackRate = Math.max(0.5, Math.min(2.0, rate || 1.0));
      var p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(fallbackBrowserSpeak);
      }
    } catch (_) {
      if (seq !== state.speakSeq) return;
      state.isSpeaking = false;
      renderStage();
      if (typeof onEnd === "function") onEnd();
    }
  }

  function speakText(text, rate, onEnd) {
    if (!text) return;
    stopSpeaking();
    _keepAudioWarm();
    state.toastMsg = "";
    state.isSpeaking = true;
    var seq = state.speakSeq;
    var lang = getAccentLang();
    var r = Math.max(0.5, Math.min(2.0, rate || 1.0));
    renderStage();

    var finished = false;
    function done() {
      if (finished || seq !== state.speakSeq) return;
      finished = true;
      if (state.speakWatchdog) { clearTimeout(state.speakWatchdog); state.speakWatchdog = 0; }
      state.isSpeaking = false;
      state.activeUtterance = null;
      renderStage();
      if (typeof onEnd === "function") onEnd();
    }

    function fallbackOnline() {
      if (finished || seq !== state.speakSeq) return;
      if (state.speakWatchdog) { clearTimeout(state.speakWatchdog); state.speakWatchdog = 0; }
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      state.activeUtterance = null;
      _playOnlineTts(text, lang, r, seq, onEnd);
    }

    try {
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
        fallbackOnline();
        return;
      }
      _ensureVoicesInit();
      var voice = _pickBestVoice(lang);
      var hadActive = !!(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (hadActive) window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();

      var doSpeak = function () {
        if (seq !== state.speakSeq) return;
        var started = false;
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = r;
        if (voice) u.voice = voice;
        u.onstart = function () {
          started = true;
          if (state.speakWatchdog) { clearTimeout(state.speakWatchdog); state.speakWatchdog = 0; }
        };
        u.onend = function () { done(); };
        u.onerror = function () {
          if (!started) fallbackOnline();
          else done();
        };
        state.activeUtterance = u;
        state.speakWatchdog = setTimeout(function () {
          if (!started && seq === state.speakSeq) {
            fallbackOnline();
          }
        }, 650);
        window.speechSynthesis.speak(u);
      };

      if (hadActive) {
        state.speakDelayTimer = setTimeout(doSpeak, 30);
      } else {
        doSpeak();
      }
    } catch (_) {
      fallbackOnline();
    }
  }

  function playBeep(freq, durMs) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.value = freq || 660; gain.gain.value = 0.05;
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start();
      setTimeout(function () { try { osc.stop(); ctx.close(); } catch (_) {} }, durMs || 80);
    } catch (_) {}
  }


  /* -------------------- Lexical-Chunk Vocabulary Linkage + Micro-AI Engine -------------------- */
  var _BAD_CHUNK_TAIL_RE = /\b(of|on|in|to|for|with|at|by|from|into|onto|about|as|a|an|the|and|or|but|that|which|who)$/i;
  var _PLACEHOLDER_RE = /\b(sb\.?|sth\.?|one's|oneself)\b/i;

  function collectVocabChunkPool(maxChunks) {
    var bridge = getBridge();
    if (!bridge) return [];
    var limit = maxChunks || 18;
    var recs = [];
    var seenWord = Object.create(null);
    function pushRecs(list, prio) {
      if (!Array.isArray(list)) return;
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (!r || !r[1]) continue;
        var lw = String(r[1]).trim().toLowerCase();
        if (!lw || seenWord[lw]) continue;
        seenWord[lw] = 1;
        recs.push({ rec: r, word: String(r[1]).trim(), prio: prio });
      }
    }
    pushRecs(bridge.getYellowRecords ? bridge.getYellowRecords() : [], 3);
    var prog = bridge.getProgressRecords ? bridge.getProgressRecords() : null;
    if (prog) {
      pushRecs(prog.current || [], 2);
      pushRecs((prog.before || []).slice(-60).reverse(), 1);
    } else {
      pushRecs(bridge.getVisibleRecords ? bridge.getVisibleRecords() : [], 2);
    }

    var chunks = [];
    var seenExpr = Object.create(null);
    for (var i = 0; i < recs.length && chunks.length < limit; i++) {
      var item = recs[i];
      var pickedForWord = 0;
      var collocs = bridge.parseCollocs ? bridge.parseCollocs(item.rec) : [];
      for (var ci = 0; ci < collocs.length && pickedForWord < 2 && chunks.length < limit; ci++) {
        var c = collocs[ci];
        var raw = String((c && (c.en || c.expr || c.phrase)) || (typeof c === "string" ? c : "")).replace(/<[^>]+>/g, "").trim();
        if (!raw || raw.length < 4 || raw.length > 48) continue;
        if (_PLACEHOLDER_RE.test(raw) || _BAD_CHUNK_TAIL_RE.test(raw)) continue;
        var key = raw.toLowerCase();
        if (seenExpr[key]) continue;
        seenExpr[key] = 1;
        chunks.push({ word: item.word, chunk: raw, zh: String((c && (c.zh || c.mean)) || "").trim().slice(0, 20), isYellow: item.prio === 3 });
        pickedForWord++;
      }
      if (!pickedForWord && chunks.length < limit) {
        var wMean = String(item.rec[4] || "").replace(/<[^>]+>/g, " ").trim().slice(0, 20);
        if (item.word && !seenExpr[item.word.toLowerCase()]) {
          seenExpr[item.word.toLowerCase()] = 1;
          chunks.push({ word: item.word, chunk: item.word, zh: wMean, isYellow: item.prio === 3 });
        }
      }
    }
    return chunks;
  }

  function _extractJsonFromAiText(txt) {
    var cleaned = String(txt || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    if (!cleaned) throw new Error("EMPTY");
    try { return JSON.parse(cleaned); } catch (_) {}
    var objMatch = cleaned.match(/\{[\s\S]*\}/);
    var arrMatch = cleaned.match(/\[[\s\S]*\]/);
    if (objMatch && (!arrMatch || objMatch.index < arrMatch.index)) {
      try { return JSON.parse(objMatch[0]); } catch (_) {}
    }
    if (arrMatch) {
      try { return JSON.parse(arrMatch[0]); } catch (_) {}
    }
    if (objMatch) return JSON.parse(objMatch[0]);
    throw new Error("INVALID_JSON");
  }

  async function _callMicroSpeakingAi(promptText, systemMsg) {
    var cfg = getAiCfg();
    var hasKey = cfg && cfg.apiKey && cfg.apiKey.trim().length > 6;
    if (!hasKey) throw new Error("NO_KEY");
    var endpoint = ((cfg.baseUrl || cfg.endpoint || cfg.url) || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    if (endpoint.indexOf("/chat/completions") === -1) endpoint += "/chat/completions";
    var model = cfg.model || "deepseek-chat";
    var resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.apiKey.trim() },
      body: JSON.stringify({
        model: model,
        temperature: 0.3,
        messages: [
          { role: "system", content: systemMsg || "你是英语口语语块教练。严格只输出合法 JSON，不要输出任何额外解释或 markdown 标记。" },
          { role: "user", content: promptText }
        ]
      })
    });
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    var data = await resp.json();
    var txt = data && data.choices && data.choices[0] && data.choices[0].message ? String(data.choices[0].message.content || "") : "";
    return _extractJsonFromAiText(txt);
  }

  function _notifyToast(msg) {
    var b = window.__LD_SENT_BRIDGE__;
    if (b && typeof b.toast === "function") b.toast(msg);
  }

  function _applyAiSwapResult(pat, parsed) {
    var skeleton = "";
    var slotRule = "";
    var arr = null;
    if (Array.isArray(parsed)) {
      arr = parsed;
    } else if (parsed && typeof parsed === "object") {
      skeleton = String(parsed.skeleton || "").trim();
      slotRule = String(parsed.slotRule || parsed.rule || "").trim();
      arr = Array.isArray(parsed.drills) ? parsed.drills : (Array.isArray(parsed.items) ? parsed.items : []);
    }
    if (!Array.isArray(arr) || !arr.length) throw new Error("EMPTY");
    var newDrills = [];
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i];
      if (!o || !o.ans) continue;
      var ans = String(o.ans).trim();
      var cue = String(o.cue || ans).trim();
      var hint = String(o.hint || o.chunk || "").trim();
      var srcW = String(o.srcWord || "").trim();
      var keys = ans.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4);
      var tier = String(o.tier || (i < 2 ? "L1热身" : (i < 4 ? "L2实战" : "L3加压"))).trim();
      newDrills.push({
        cue: cue,
        hint: hint || ans,
        ans: ans,
        keys: keys,
        tier: tier,
        srcWord: srcW,
        srcChunk: String(o.chunk || hint || "").trim(),
        srcBadge: srcW ? "AI·词库语块" : "AI·地道搭配",
        isAiChunk: true
      });
    }
    if (!newDrills.length) throw new Error("EMPTY");
    var store = loadCustomStore();
    store.aiDrillsCache = store.aiDrillsCache || {};
    store.aiDrillsCache[pat.id] = newDrills;
    if (skeleton) {
      store.aiSkeletonCache = store.aiSkeletonCache || {};
      store.aiSkeletonCache[pat.id] = {
        skeleton: skeleton,
        slotRule: slotRule,
        original: pat.shadowPlain || pat.chunk,
        updatedAt: Date.now()
      };
    }
    saveCustomStore(store);
    buildDrillQueue(pat);
    state.drillPos = 0; state.drillPass = 0; state.lastFeedback = null;
    state.showAiPasteBox = false;
    var vocabHits = newDrills.filter(function (x) { return !!x.srcWord; }).length;
    _notifyToast("已缓存 " + newDrills.length + " 句" + (vocabHits ? "（命中 " + vocabHits + " 词）" : ""));
  }

  function _applyAiDailyPackResult(arr) {
    if (!Array.isArray(arr) || !arr.length) throw new Error("EMPTY");
    var d = new Date();
    var mm = (d.getMonth() + 1 < 10 ? "0" : "") + (d.getMonth() + 1);
    var dd = (d.getDate() < 10 ? "0" : "") + d.getDate();
    var themeName = "今日语块 · " + mm + "-" + dd;
    var store = loadCustomStore();
    if (!store.themes.some(function (t) { return t.name === themeName; })) {
      store.themes.unshift({ name: themeName, color: "#a855f7", builtin: false });
    }
    var firstId = null;
    var added = 0;
    for (var i = 0; i < arr.length; i++) {
      var o = arr[i];
      if (!o || !o.en) continue;
      var en = String(o.en).trim();
      var zh = String(o.zh || en).trim();
      var sk = String(o.skeleton || o.chunk || "").trim();
      var srcW = String(o.word || "").trim();
      var srcC = String(o.chunk || "").trim();
      var keys = en.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4);
      var patObj = buildPatternFromImportedItem({
        en: en,
        zh: (srcW ? (srcW + " · ") : "") + zh.slice(0, 16),
        chunk: sk,
        drills: [{ cue: zh, hint: srcC || en, keys: keys, ans: en, srcWord: srcW, srcChunk: srcC, srcBadge: "词库语块", isAiChunk: true }]
      }, themeName, i);
      store.customPatterns.push(patObj);
      if (!firstId) firstId = patObj.id;
      added++;
    }
    if (!added) throw new Error("EMPTY");
    saveCustomStore(store);
    syncPatternsFromStore();
    state.showAiPasteBox = false;
    if (firstId) {
      var ni = PATTERNS.findIndex(function (p) { return p.id === firstId; });
      if (ni >= 0) {
        state.patternIdx = ni;
        state.expandedThemes[themeName] = true;
        buildDrillQueue(PATTERNS[ni]);
      }
    }
    _notifyToast("已生成「" + themeName + "」（" + added + " 组词库语块句型）并永久保存");
  }

  function applyPastedAiJson() {
    var ta = document.getElementById("spAiJsonPaste");
    if (!ta || !ta.value.trim()) {
      _notifyToast("请先粘贴 AI 返回的 JSON 内容");
      return;
    }
    var pat = PATTERNS[state.patternIdx];
    try {
      var parsed = _extractJsonFromAiText(ta.value);
      if (Array.isArray(parsed) && parsed[0] && parsed[0].en && !parsed[0].ans) {
        _applyAiDailyPackResult(parsed);
      } else if (pat) {
        _applyAiSwapResult(pat, parsed);
      }
      renderStage();
    } catch (err) {
      _notifyToast("JSON 解析失败，请确认粘贴了完整的 AI 返回内容");
    }
  }

  function resetAiSkeletonForCurrentPattern() {
    var pat = PATTERNS[state.patternIdx];
    if (!pat) return;
    var store = loadCustomStore();
    var changed = false;
    if (store.aiSkeletonCache && store.aiSkeletonCache[pat.id]) { delete store.aiSkeletonCache[pat.id]; changed = true; }
    if (store.aiDrillsCache && store.aiDrillsCache[pat.id]) { delete store.aiDrillsCache[pat.id]; changed = true; }
    if (changed) {
      saveCustomStore(store);
      buildDrillQueue(pat);
      renderStage();
      _notifyToast("已恢复原句");
    }
  }

  async function runAiSwapForCurrentPattern() {
    var pat = PATTERNS[state.patternIdx];
    if (!pat || state.aiSwapping) return;
    var pool = collectVocabChunkPool(18);
    var chunkListStr = pool.map(function (c) { return c.chunk + " (" + c.word + ")"; }).join(", ");
    var origSent = String(pat.shadowPlain || pat.chunk || "").trim();
    var themeLabel = String(pat.theme || "日常口语").trim();
    var prompt =
      '原句："' + origSent + '"\n' +
      '所属主题：' + themeLabel + '（中文场景：' + (pat.zh || "") + '）\n' +
      '任务：\n' +
      '1. 从原句中只切出【1 个最值得高频复用的核心意群槽位】用 [___] 替代，锁死原句其余全部词序、时态和介词。绝对不要把固定搭配或动词+介词（如 look forward to, depend on, push back）切碎！\n' +
      '2. 用简洁中文写出该槽位的语法与主题约束（slotRule，14字以内，如：动词原形短语 · 职场汇报动作）。\n' +
      '3. 严格围绕「' + themeLabel + '」主题，只替换 [___] 这一处，按【由浅入深 3 档扩句】生成 6 句成年人真实高密度口语（严禁 borrow your pen / have a class 类过短教科书短语）：\n' +
      '   - 第1~2句（tier="L1热身"）：槽位 5~7 词，先把主题核心语块嵌顺；\n' +
      '   - 第3~4句（tier="L2实战"）：槽位 8~11 词，必须带上具体对象、时间、范围或修饰限定；\n' +
      '   - 第5~6句（tier="L3加压"）：槽位 12~16 词，自然带出原因、条件或从句延展，训练长句气口与工作记忆。\n' +
      (chunkListStr ? ('4. 优先把以下用户词库语块中的 3~5 个自然融入对应档位的槽位中（搭配不自然则直接跳过，绝不硬塞）：' + chunkListStr + '\n') : '') +
      '严格返回单个 JSON 对象（不要 markdown）：\n' +
      '{"skeleton":"含唯一 [___] 的锁死骨架","slotRule":"槽位约束","drills":[{"tier":"L1热身|L2实战|L3加压","cue":"自然中文提示(准确体现该档位全部细节)","hint":"填入槽位的完整英文信息块","ans":"完整自然英文句","srcWord":"命中词库原词(未用词库则空字符串)","chunk":"核心语块"}]}';

    state.aiSwapping = true;
    renderStage();
    try {
      var parsed = await _callMicroSpeakingAi(prompt, "你是严谨的英语口语 FSI 语块教练。切槽绝不破坏固定搭配，替换句必须自然地道且忠于主题。严格只输出合法 JSON 对象。");
      state.aiSwapping = false;
      _applyAiSwapResult(pat, parsed);
      renderStage();
    } catch (err) {
      state.aiSwapping = false;
      if (err && err.message === "NO_KEY") {
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(prompt).catch(function () {}); } catch (_) {}
        state.showToolsDrawer = true;
        state.showAiPasteBox = true;
        state.aiPasteMode = "swap";
        _notifyToast("已复制提示词，请粘贴 JSON");
      } else {
        _notifyToast("AI 切槽换词失败：" + (err && err.message ? err.message : "请稍后重试"));
      }
      renderStage();
    }
  }

  async function runAiGenerateDailyChunkPack() {
    if (state.aiDailyPackLoading) return;
    var pool = collectVocabChunkPool(10);
    if (!pool.length) {
      _notifyToast("当前词库暂无可抽取语块，请先在背词页打开词表");
      return;
    }
    var picked = pool.slice(0, 8);
    var listStr = picked.map(function (c, idx) { return (idx + 1) + ". " + c.chunk + " [原词:" + c.word + (c.zh ? " / " + c.zh : "") + "]"; }).join("\n");
    var prompt =
      "请为以下词库语块各配 1 个最贴合它语域（日常沟通/职场汇报/观点表达）的地道口语句型骨架，造出 1 句自然完整的英文口语句。\n" +
      "语块列表：\n" + listStr + "\n" +
      '返回严格 JSON 数组，每项键：{"word":"原词","chunk":"核心语块","skeleton":"可复用句型骨架(含[___]槽位)","en":"完整英文句","zh":"自然中文翻译"}';

    state.aiDailyPackLoading = true;
    renderStage();
    try {
      var arr = await _callMicroSpeakingAi(prompt);
      state.aiDailyPackLoading = false;
      _applyAiDailyPackResult(arr);
      renderStage();
    } catch (err) {
      state.aiDailyPackLoading = false;
      if (err && err.message === "NO_KEY") {
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(prompt).catch(function () {}); } catch (_) {}
        state.showToolsDrawer = true;
        state.showAiPasteBox = true;
        state.aiPasteMode = "daily";
        _notifyToast("已复制提示词，请粘贴 JSON");
      } else {
        _notifyToast("生成今日语块包失败：" + (err && err.message ? err.message : "请稍后重试"));
      }
      renderStage();
    }
  }

  function blockCurrentDrillVariant() {
    var cur = state.drillQueue[state.drillPos];
    if (!cur || !cur.item || !cur.item.ans) return;
    var store = loadCustomStore();
    store.blockedDrills = store.blockedDrills || {};
    store.blockedDrills[String(cur.item.ans).toLowerCase()] = 1;
    saveCustomStore(store);
    state.drillQueue.splice(state.drillPos, 1);
    if (!state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
    if (state.drillPos >= state.drillQueue.length) state.drillPos = 0;
    state.lastFeedback = null;
    renderStage();
    _notifyToast("已跳过此条");
  }

  function buildDrillQueue(pattern) {
    if (pattern && pattern.id === "p_hook_custom" && Array.isArray(pattern.drills)) {
      state.drillQueue = pattern.drills.map(function (d) { return { pattern: pattern, item: d, isSrs: false }; });
      state.drillPos = 0;
      state.drillPass = 0;
      state.drillStreak = 0;
      state.lastFeedback = null;
      state.autoMatchedCount = 0;
      state.activeScopeLabel = "句子挂钩联动";
      return;
    }
    var store0 = loadCustomStore();
    var blockedMap = (store0 && store0.blockedDrills) ? store0.blockedDrills : {};
    var aiCached = (store0 && store0.aiDrillsCache && Array.isArray(store0.aiDrillsCache[pattern.id])) ? store0.aiDrillsCache[pattern.id] : [];
    var base = [];
    for (var ai = 0; ai < aiCached.length; ai++) {
      var ac = aiCached[ai];
      if (!ac || !ac.ans || blockedMap[String(ac.ans).toLowerCase()]) continue;
      base.push(ac);
    }
    if (state.sourceMode !== "preset") {
      var ext = extractAutoDrillsFromRecords(pattern, state.sourceMode);
      state.autoMatchedCount = ext.autoCount;
      state.activeScopeLabel = ext.scopeLabel;
      for (var ei = 0; ei < ext.drills.length; ei++) {
        var ed = ext.drills[ei];
        if (!ed || !ed.ans || blockedMap[String(ed.ans).toLowerCase()]) continue;
        if (!base.some(function (x) { return String(x.ans || "").toLowerCase() === String(ed.ans).toLowerCase(); })) {
          base.push(ed);
        }
      }
    } else {
      state.autoMatchedCount = 0;
      state.activeScopeLabel = "精选预设";
    }
    for (var p = 0; p < pattern.drills.length && base.length < state.targetRounds; p++) {
      var pd = pattern.drills[p];
      if (pd && pd.ans && !blockedMap[String(pd.ans).toLowerCase()]) base.push(pd);
    }
    if (!base.length) base = pattern.drills.slice();

    var out = [];
    var srs = loadSrs();
    var otherDrills = [];
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i].id === pattern.id) continue;
      for (var j = 0; j < Math.min(2, PATTERNS[i].drills.length); j++) {
        otherDrills.push({ pattern: PATTERNS[i], item: PATTERNS[i].drills[j], isSrs: true });
      }
    }
    var idx = 0;
    for (var r = 0; r < state.targetRounds; r++) {
      if (r > 0 && r % 4 === 3 && otherDrills.length > 0) {
        out.push(otherDrills[Math.floor(Math.random() * otherDrills.length)]);
      } else {
        out.push({ pattern: pattern, item: base[idx % base.length], isSrs: false });
        idx++;
      }
    }
    state.drillQueue = out;
    state.drillPos = 0;
    state.drillPass = 0;
    state.drillStreak = 0;
    state.lastFeedback = null;
  }

  function startDrillCountdown() {
    stopTimersAndMic();
    state.timerRunning = true;
    state.timerStartMs = performance.now();
    state.lastFeedback = null;
    updateCountdownDom(0);

    function tick() {
      if (!state.timerRunning || !state.open || state.subMode !== "drill" || state.drillPhase !== "drill") return;
      var elapsed = performance.now() - state.timerStartMs;
      updateCountdownDom(elapsed);
      if (state.timerLimitMs > 0 && elapsed >= state.timerLimitMs) {
        state.timerRunning = false;
        stopMicVad();
        playBeep(240, 140);
        var cur = state.drillQueue[state.drillPos];
        state.drillStreak = 0;
        var limStr = (state.timerLimitMs / 1000).toFixed(1) + "s";
        state.lastFeedback = {
          type: "warn",
          text: "超时提示（>" + limStr + "，可继续表达或重来）",
          ans: cur ? cur.item.ans : "",
          word: cur ? (cur.item.srcWord || (cur.item.keys ? cur.item.keys[0] : "")) : ""
        };
        renderStage();
        return;
      }
      state.timerRaf = requestAnimationFrame(tick);
    }
    state.timerRaf = requestAnimationFrame(tick);
  }

  function updateCountdownDom(elapsedMs) {
    if (!state.timerLimitMs || state.timerLimitMs <= 0) {
      var numEl0 = document.getElementById("spTimerNum");
      if (numEl0) numEl0.textContent = "自由";
      return;
    }
    var left = Math.max(0, (state.timerLimitMs - elapsedMs) / 1000);
    var pct = Math.max(0, Math.min(100, (left / (state.timerLimitMs / 1000)) * 100));
    var numEl = document.getElementById("spTimerNum");
    var barEl = document.getElementById("spTimerFill");
    if (numEl) { numEl.textContent = left.toFixed(1) + "s"; numEl.classList.toggle("is-urgent", left <= 1.0); }
    if (barEl) { barEl.style.width = pct + "%"; barEl.classList.toggle("is-urgent", left <= 1.0); }
  }

  function completeCurrentDrill(pass, rtMs, customMsg) {
    var cur = state.drillQueue[state.drillPos];
    if (!cur) return;
    stopTimersAndMic();
    var srs = loadSrs();
    srs.stats.totalDrills = (srs.stats.totalDrills || 0) + 1;
    srs.stats.zeroTokenHits = (srs.stats.zeroTokenHits || 0) + 1;
    if (pass) {
      playBeep(780, 65);
      var usedMs = Math.max(250, Math.min(3000, Math.round(rtMs || 1150)));
      srs.stats.rtSumMs = (srs.stats.rtSumMs || 0) + usedMs;
      srs.stats.rtCount = (srs.stats.rtCount || 0) + 1;
      saveSrs(srs);
      state.drillPass++;
      state.drillStreak++;
      state.lastFeedback = {
        type: "ok",
        text: (customMsg || "过关 · " + (usedMs / 1000).toFixed(2) + "s"),
        ans: cur.item.ans,
        word: cur.item.srcWord || ""
      };
      if (state.drillPos + 1 >= state.drillQueue.length) {
        state.subMode = "shadow";
        renderStage();
      } else {
        state.drillPos++;
        renderStage();
      }
    } else {
      playBeep(260, 120);
      saveSrs(srs);
      state.drillStreak = 0;
      state.lastFeedback = {
        type: "warn",
        text: customMsg || "卡壳，原地再试一次",
        ans: cur.item.ans,
        word: cur.item.srcWord || (cur.item.keys ? cur.item.keys[0] : "")
      };
      renderStage();
    }
  }

  function startMicAndTimer() {
    if (state.vadActive) { stopMicVad(); renderStage(); return; }
    startDrillCountdown();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      renderStage();
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      state.vadActive = true;
      state.vadStream = stream;
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = new AC();
      state.vadCtx = ctx;
      var src = ctx.createMediaStreamSource(stream);
      var analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      var buf = new Uint8Array(analyser.frequencyBinCount);
      var voiceFrames = 0;
      var guardUntil = performance.now() + 180;

      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          var sr = new SR();
          sr.lang = getAccentLang(); sr.interimResults = true; sr.continuous = false;
          sr.onresult = function (ev) {
            var txt = "";
            for (var i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
            state.srLastText = txt.trim();
            var inp = document.getElementById("spDrillInput");
            if (inp && txt) inp.value = txt.trim();
          };
          sr.start();
          state.srInstance = sr;
        } catch (_) {}
      }

      // v3.8.36: Record real microphone audio for server-grade Whisper/Allosaurus assessment
      state.srLastText = "";
      state.asrResult = null;
      state.mediaChunks = [];
      if (typeof MediaRecorder !== "undefined") {
        try {
          var mime = (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/webm;codecs=opus"))
            ? "audio/webm;codecs=opus"
            : "";
          var mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
          var refSnapshot = getCurrentDrillAns();
          mr.ondataavailable = function (ev) {
            if (ev.data && ev.data.size > 0) state.mediaChunks.push(ev.data);
          };
          mr.onstop = function () {
            if (state.mediaChunks.length) {
              var blob = new Blob(state.mediaChunks, { type: mime || "audio/webm" });
              state.mediaChunks = [];
              assessAudioBlob(blob, refSnapshot, {
                accent: (typeof getAccentLang === "function" && getAccentLang().indexOf("GB") !== -1) ? "uk" : "us",
                transcriptHint: state.srLastText || ""
              });
            }
          };
          mr.start();
          state.mediaRecorder = mr;
        } catch (_) {}
      }

      function loopVad() {
        if (!state.vadActive) return;
        analyser.getByteTimeDomainData(buf);
        var sum = 0;
        for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
        var rms = Math.sqrt(sum / buf.length);
        if (performance.now() > guardUntil && rms > 0.045) {
          voiceFrames++;
          if (voiceFrames >= 4 && state.timerRunning) {
            var rt = performance.now() - state.timerStartMs;
            state.timerRunning = false;
            if (state.timerRaf) { cancelAnimationFrame(state.timerRaf); state.timerRaf = 0; }
            var st = document.getElementById("spMicHint");
            if (st) st.textContent = "已开口 " + (rt / 1000).toFixed(2) + "s · 说完选下方过关/重来";
          }
        }
        state.vadRaf = requestAnimationFrame(loopVad);
      }
      renderStage();
      state.vadRaf = requestAnimationFrame(loopVad);
    }).catch(function () {
      renderStage();
    });
  }

  async function runStep4Review() {
    var pat = PATTERNS[state.patternIdx];
    var text = String(state.outputDraft || "").trim();
    if (!text) return;
    state.outputLoading = true;
    state.outputReview = null;
    renderStage();

    var srs = loadSrs();
    var prev = srs.items[pat.id] || { level: 0, reps: 0 };
    var days = prev.level === 0 ? 1 : (prev.level === 1 ? 3 : 7);
    srs.items[pat.id] = { level: Math.min(3, (prev.level || 0) + 1), reps: (prev.reps || 0) + 1, lastTs: Date.now(), nextDue: Date.now() + days * 86400000 };
    srs.stats.sessions = (srs.stats.sessions || 0) + 1;

    var cfg = getAiCfg();
    var hasKey = cfg && cfg.apiKey && cfg.apiKey.trim().length > 6;
    var endpoint = ((cfg && (cfg.baseUrl || cfg.endpoint || cfg.url)) || "https://api.deepseek.com/v1").replace(/\/+$/, "");
    if (endpoint.indexOf("/chat/completions") === -1) endpoint += "/chat/completions";
    var model = (cfg && cfg.model) || "deepseek-chat";

    if (hasKey && navigator.onLine) {
      try {
        var resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": "Bearer " + cfg.apiKey.trim() },
          body: JSON.stringify({
            model: model, temperature: 0.3, max_tokens: 220,
            messages: [
              { role: "system", content: "你是英语母语口语教练。用简洁中文点评用户造句：1) 句型是否地道；2) 指出1处最影响自然度的措辞；3) 给出1句更地道的母语说法。100字以内。" },
              { role: "user", content: "句型：" + pat.chunk + "\n场景：" + pat.scenario + "\n造句：" + text }
            ]
          })
        });
        if (resp.ok) {
          var j = await resp.json();
          var content = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
          if (content) {
            srs.stats.aiCalls = (srs.stats.aiCalls || 0) + 1;
            saveSrs(srs);
            state.outputLoading = false;
            state.outputReview = { mode: "ai", title: "点评 " + days + " 天后复习", body: content.trim(), modelAns: pat.modelAns };
            renderStage();
            return;
          }
        }
      } catch (_) {}
    }

    var skCheck = evaluateLocalFuzzy(text, pat, { keys: [], hint: "" });
    srs.drafts.unshift({ patId: pat.id, text: text, ts: Date.now() });
    if (srs.drafts.length > 30) srs.drafts.length = 30;
    saveSrs(srs);
    state.outputLoading = false;
    state.outputReview = {
      mode: "offline",
      title: "已记录（" + days + " 天后复习）",
      body: skCheck.ok ? "核心骨架命中。对照下方母语范句与韵律谱跟读一遍即可。" : skCheck.reason + "。建议对照下方范句再说一遍。",
      modelAns: pat.modelAns
    };
    renderStage();
  }

  /* -------------------- Clean Minimal CSS -------------------- */
  function injectStyles() {
    if (document.getElementById("ldFsiSpeakingCss")) return;
    var css = [
      /* v3.2.24 Borderless Full-Bleed Big-Type Stage — 100% synced with let's do it.html (Oxford Bond Light + Warm Charcoal Dark + --ui-accent) */
      ".sp-split{width:100%;height:100%;min-height:480px;display:flex;background:var(--ui-sheet,#ffffff);overflow:hidden;}",
      ".sp-tree-side{width:var(--sys-nav-w,220px);min-width:var(--sys-nav-w,220px);max-width:var(--sys-nav-w,220px);flex:0 0 var(--sys-nav-w,220px);background:var(--ui-subtle,#fafbfc);border-right:1px solid var(--ui-rule,#e4e8ee);display:flex;flex-direction:column;overflow:hidden;overflow-x:clip;overscroll-behavior:contain;transition:width 0.16s var(--ease-out-quint,cubic-bezier(0.23,1,0.32,1)),opacity 0.12s ease;}",
      ".sp-split.is-nav-collapsed .sp-tree-side{width:0;min-width:0;max-width:0;flex:0 0 0px;border-right:0;opacity:0;pointer-events:none;}",
      ".sp-tree-head{min-height:var(--sys-subbar-h,40px);padding:5px 12px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:600;color:var(--ui-dim,#7b8698);flex-shrink:0;}",
      ".sp-tree-collapse-btn{width:24px;height:24px;padding:0;border-radius:5px;border:1px solid transparent;background:transparent;color:var(--ui-dim,#7b8698);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:background 0.12s,color 0.12s,border-color 0.12s;}",
      ".sp-tree-collapse-btn:hover{background:var(--ui-wash,#eff1f5);border-color:var(--ui-rule,#e4e8ee);color:var(--ui-ink,#181d26);}",
      ".sp-tree-expand-btn{display:inline-flex;height:var(--sys-ctl-h,28px);padding:0 9px 0 7px;border-radius:var(--sys-rad-ctl,6px);border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#ffffff);color:var(--ui-sub,#546072);font-size:12px;font-weight:500;align-items:center;gap:5px;cursor:pointer;flex-shrink:0;white-space:nowrap;transition:background 0.12s,color 0.12s,border-color 0.12s;}",
      ".sp-tree-expand-btn:hover{background:var(--ui-wash,#eff1f5);border-color:var(--ui-rule-strong,#cbd2dd);color:var(--ui-ink,#181d26);}",
      ".sp-tree-foot-val{font-family:var(--ui-mono,ui-monospace,SFMono-Regular,monospace);color:var(--ui-sub,#546072);font-variant-numeric:tabular-nums;}",
      ".sp-kbd-grid{display:grid;grid-template-columns:auto 1fr;gap:5px 10px;align-items:center;font-size:11.5px;color:var(--ui-sub,#546072);}",
      ".sp-tree-head-acts{display:inline-flex;align-items:center;gap:4px;}",
      ".sp-head-add-btn{height:24px;padding:0 8px;border-radius:5px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#ffffff);color:var(--ui-sub,#546072);font-size:11.5px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:3px;transition:background 0.12s,color 0.12s,border-color 0.12s;}",
      ".sp-head-add-btn:hover{background:var(--ui-wash,#eff1f5);border-color:var(--ui-rule-strong,#cbd2dd);color:var(--ui-ink,#181d26);}",
      ".sp-tree-sep{height:1px;background:var(--ui-rule-soft,#eef1f5);margin:5px 4px;flex-shrink:0;}",
      ".sp-tree-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}",
      ".sp-tree-sq{width:7px;height:7px;border-radius:2px;flex-shrink:0;}",
      ".sp-tree-right{display:inline-flex;align-items:center;gap:2px;flex-shrink:0;}",
      ".sp-tree-acts{display:none;align-items:center;gap:2px;}",
      ".sp-tree-item:hover .sp-tree-acts{display:inline-flex;}",
      ".sp-tree-item:hover .sp-tree-cnt.has-acts{display:none;}",
      ".sp-tree-act-btn{width:20px;height:20px;border:0;border-radius:4px;background:transparent;color:var(--ui-dim,#7b8698);font-size:12px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:background 0.12s,color 0.12s;}",
      ".sp-tree-act-btn:hover{background:var(--ui-wash,#eff1f5);color:var(--ui-ink,#181d26);}",
      ".sp-modal-mask{position:fixed;inset:0;background:rgba(15,20,30,0.42);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;}",
      ".sp-modal{width:min(460px,100%);background:var(--ui-sheet,#ffffff);border:1px solid var(--ui-rule,#e4e8ee);border-radius:8px;overflow:hidden;color:var(--ui-ink,#181d26);display:flex;flex-direction:column;}",
      ".sp-modal-head{padding:12px 16px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);display:flex;align-items:center;justify-content:space-between;font-size:13.5px;font-weight:600;}",
      ".sp-modal-body{padding:14px 16px;display:flex;flex-direction:column;gap:12px;max-height:70vh;overflow-y:auto;}",
      ".sp-field{display:flex;flex-direction:column;gap:5px;}",
      ".sp-field label{font-size:12px;font-weight:500;color:var(--ui-sub,#546072);}",
      ".sp-field input,.sp-field select,.sp-field textarea{width:100%;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);color:var(--ui-ink,#181d26);border-radius:5px;padding:7px 10px;font-size:13px;font-family:inherit;outline:none;}",
      ".sp-field input:focus,.sp-field select:focus,.sp-field textarea:focus{border-color:var(--ui-accent-bd,rgba(30,70,184,0.44));background:var(--ui-sheet,#ffffff);}",
      ".sp-color-row{display:flex;align-items:center;gap:8px;}",
      ".sp-color-dot{width:18px;height:18px;border-radius:4px;border:2px solid transparent;cursor:pointer;padding:0;}",
      ".sp-color-dot.is-sel{border-color:var(--ui-ink,#181d26);transform:scale(1.1);}",
      ".sp-modal-foot{padding:10px 16px;border-top:1px solid var(--ui-rule-soft,#eef1f5);display:flex;align-items:center;justify-content:flex-end;gap:8px;background:var(--ui-subtle,#fafbfc);}",
      ".sp-kbd{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:19px;padding:0 5px;border-radius:4px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#ffffff);color:var(--ui-ink,#181d26);font-family:var(--ui-mono,ui-monospace,SFMono-Regular,monospace);font-size:10.5px;font-weight:600;line-height:1;}",
      ".sp-tree-scroll{flex:1 1 0%;min-height:0;overflow-y:auto;padding:8px 8px 12px;display:flex;flex-direction:column;gap:2px;}",
      ".sp-tree-item{width:100%;height:30px;min-height:30px;padding:0 7px;margin:0;border:none;border-radius:5px;background:transparent;font-size:12.5px;color:var(--ui-sub,#546072);display:flex;align-items:center;justify-content:space-between;gap:6px;cursor:pointer;text-align:left;transition:background 0.12s,color 0.12s;}",
      ".sp-tree-item.is-sub{height:26px;min-height:26px;font-size:12px;}",
      ".sp-tree-item:hover{background:var(--ui-hover,rgba(20,25,35,0.038));color:var(--ui-ink,#181d26);}",
      ".sp-tree-item.active{background:var(--ui-accent-soft,rgba(30,70,184,0.075));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".sp-tree-left{display:flex;align-items:center;gap:6px;min-width:0;flex:1;}",
      ".sp-tree-tgl{width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;color:var(--ui-dim,#7b8698);font-size:10px;flex-shrink:0;}",
      ".sp-tree-ico{width:13px;height:13px;flex-shrink:0;color:var(--ui-dim,#7b8698);}",
      ".sp-tree-item.active .sp-tree-ico,.sp-tree-item.active .sp-tree-cnt{color:var(--ui-accent,#1e46b8);}",
      ".sp-tree-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
      ".sp-tree-cnt{font-family:var(--ui-mono,ui-monospace,SFMono-Regular,monospace);font-size:10.5px;color:var(--ui-dim,#7b8698);font-variant-numeric:tabular-nums;min-width:14px;text-align:right;flex-shrink:0;}",
      ".sp-tree-branch{display:flex;flex-direction:column;gap:1px;padding-left:16px;margin-left:7px;border-left:1px solid var(--ui-rule,#e4e8ee);margin-bottom:3px;}",
      ".sp-tree-due-dot{width:5px;height:5px;border-radius:50%;background:var(--ui-amber,#9a5b13);flex-shrink:0;}",
      ".sp-tree-foot{padding:9px 12px;border-top:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px;color:var(--ui-dim,#7b8698);flex-shrink:0;}",

      /* Unified Host Buttons (--ui-accent Oxford Blue in Light / Soft Sky in Warm Charcoal Dark) */
      ".sp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 16px;border-radius:5px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-sheet,#ffffff);background-image:none;color:var(--ui-sub,#546072);font-size:13px;font-weight:500;cursor:pointer;box-shadow:none;transition:background 0.12s,border-color 0.12s,color 0.12s,opacity 0.12s;white-space:nowrap;}",
      ".sp-btn:hover:not(:disabled){background:var(--ui-hover,rgba(20,25,35,0.038));border-color:var(--ui-rule-strong,#cbd2dd);color:var(--ui-ink,#181d26);}",
      ".sp-btn:disabled{opacity:0.45;cursor:default;}",
      ".sp-btn.primary{background:var(--ui-accent,#1e46b8);border-color:var(--ui-accent,#1e46b8);color:var(--ui-accent-ink,#ffffff);font-weight:600;padding:0 26px;height:38px;font-size:13.5px;}",
      ".sp-btn.primary:hover:not(:disabled){opacity:0.9;background:var(--ui-accent,#1e46b8);border-color:var(--ui-accent,#1e46b8);color:var(--ui-accent-ink,#ffffff);}",
      ".sp-btn.is-live{background:var(--ui-teal,#0f766e);border-color:var(--ui-teal,#0f766e);color:#ffffff;font-weight:600;padding:0 26px;height:38px;font-size:13.5px;}",
      ".sp-btn.active{background:var(--ui-accent-soft,rgba(30,70,184,0.075));border-color:var(--ui-accent-bd,rgba(30,70,184,0.44));color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".sp-btn.sm{height:30px;padding:0 12px;font-size:12px;background:var(--ui-subtle,#fafbfc);}",
      ".sp-btn.primary.sm,.sp-modal-foot .sp-btn.primary{height:32px;padding:0 16px;font-size:12.5px;background:var(--ui-accent,#1e46b8) !important;border-color:var(--ui-accent,#1e46b8) !important;color:var(--ui-accent-ink,#ffffff) !important;font-weight:600;}",
      ".sp-btn.primary.sm:hover:not(:disabled){opacity:0.9;}",
      ".sp-modal.wide{width:min(620px,100%);}",
      ".sp-mtabs{display:flex;gap:4px;padding:0 16px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);background:var(--ui-subtle,#fafbfc);}",
      ".sp-mtab{padding:9px 12px;border:none;border-bottom:2px solid transparent;background:transparent;color:var(--ui-sub,#546072);font-size:12.5px;font-weight:500;cursor:pointer;font-family:inherit;}",
      ".sp-mtab.active{color:var(--ui-accent,#1e46b8);border-bottom-color:var(--ui-accent,#1e46b8);font-weight:600;}",
      ".sp-imp-hint{font-size:11.5px;color:var(--ui-dim,#7b8698);line-height:1.5;}",
      ".sp-imp-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;}",
      ".sp-imp-cnt{font-size:12px;font-weight:600;color:var(--ui-accent,#1e46b8);}",
      ".sp-ls-list{max-height:220px;overflow-y:auto;border:1px solid var(--ui-rule,#e4e8ee);border-radius:6px;background:var(--ui-subtle,#fafbfc);padding:4px;}",
      ".sp-ls-row{display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-radius:4px;cursor:pointer;font-size:12px;line-height:1.45;}",
      ".sp-ls-row:hover{background:var(--ui-hover,rgba(20,25,35,0.04));}",
      ".sp-ls-row input{width:auto;margin-top:3px;flex-shrink:0;}",
      ".sp-ls-en{color:var(--ui-ink,#181d26);font-weight:500;}",
      ".sp-ls-zh{color:var(--ui-dim,#7b8698);font-size:11.5px;margin-top:1px;}",
      ".sp-btn.rate-ok:hover{background:var(--ui-teal-soft,rgba(15,118,110,0.085));border-color:var(--ui-teal-bd,rgba(15,118,110,0.45));color:var(--ui-teal,#0f766e);}",
      ".sp-btn.rate-warn:hover{background:var(--ui-danger-soft,rgba(185,28,28,0.08));border-color:var(--ui-danger-bd,rgba(185,28,28,0.35));color:var(--ui-danger,#b91c1c);}",

      /* Right Full-Bleed Borderless Workspace */
      ".sp-right{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:var(--ui-sheet,#ffffff);}",
      ".sp-head{height:var(--sys-subbar-h,40px);padding:0 12px 0 20px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-shrink:0;position:relative;}",
      ".sp-more-btn{width:28px;height:28px;padding:0;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--ui-dim,#7b8698);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:background 0.14s,color 0.14s,border-color 0.14s;}",
      ".sp-more-btn:hover{background:var(--ui-wash,rgba(255,255,255,0.06));color:var(--ui-ink,#e6eaf2);}",
      ".sp-more-btn.active{background:var(--ui-accent-soft,rgba(59,130,246,0.14));border-color:var(--ui-accent,#3b82f6);color:var(--ui-accent,#60a5fa);}",
      ".sp-head-left{display:flex;align-items:center;gap:8px;min-width:0;}",
      ".sp-head-cat{font-size:12px;color:var(--ui-dim,#7b8698);}",
      ".sp-head-title{font-size:13px;font-weight:600;color:var(--ui-ink,#181d26);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}",
      ".sp-head-right{display:flex;align-items:center;gap:4px;flex-shrink:0;}",
      ".sp-timer-track{position:absolute;left:0;right:0;bottom:-1px;height:2px;background:transparent;pointer-events:none;}",
      ".sp-timer-fill{height:100%;background:var(--ui-accent,#1e46b8);transition:width 0.05s linear;}",
      ".sp-timer-fill.is-urgent{background:var(--ui-danger,#b91c1c);}",
      ".sp-timer-num{font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ui-sub,#546072);}",
      ".sp-timer-num.is-urgent{color:var(--ui-danger,#b91c1c);}",

      ".sp-work{flex:1;min-height:0;display:flex;overflow:hidden;}",
      ".sp-stage-col{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;}",

      /* Borderless Open Big-Type Stage (NO outer card/box) */
      ".sp-open-stage{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:36px 48px;gap:20px;}",
      ".sp-meta-quiet{font-size:13px;color:var(--ui-dim,#7b8698);letter-spacing:0.01em;}",
      ".sp-skeleton-plain{font-family:var(--ui-serif,Georgia,serif);font-size:24px;color:var(--ui-dim,#7b8698);line-height:1.4;}",
      ".sp-slot-gap{display:inline-block;padding:0 10px;margin:0 3px;border-bottom:2px dashed var(--ui-accent,#3b82f6);color:var(--ui-accent,#3b82f6);font-family:var(--ui-sans,sans-serif);font-size:17px;font-weight:600;vertical-align:baseline;}",
      ".sp-txt-link{background:none;border:none;padding:0;margin:0;font-size:12px;color:var(--ui-dim,#7b8698);cursor:pointer;text-decoration:underline;text-underline-offset:3px;}",
      ".sp-txt-link:hover{color:var(--ui-ink,#181d26);}",
      ".sp-mode-wrap{position:relative;display:inline-flex;align-items:center;}",
      ".sp-mode-trigger{height:28px;padding:0 6px 0 8px;border:none;border-radius:4px;background:transparent;color:var(--ui-ink,#e8ecf2);font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:4px;cursor:pointer;transition:background .12s,color .12s;}",
      ".sp-mode-trigger:hover,.sp-mode-trigger.open{background:var(--ui-wash,rgba(255,255,255,0.06));color:var(--ui-accent,#7aa7f8);}",
      ".sp-mode-trigger svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}",
      ".sp-mode-pop{position:absolute;top:calc(100% + 4px);left:0;min-width:124px;padding:4px;border-radius:6px;background:var(--ui-sheet,#1e2024);border:1px solid var(--ui-rule,rgba(255,255,255,0.12));box-shadow:0 6px 18px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:2px;z-index:30;}",
      ".sp-mode-opt{width:100%;height:30px;padding:0 10px;border:none;border-radius:5px;background:transparent;color:var(--ui-sub,#9ba4b4);font-size:12.5px;font-weight:500;display:flex;align-items:center;justify-content:space-between;cursor:pointer;text-align:left;}",
      ".sp-mode-opt:hover{background:var(--ui-wash,rgba(255,255,255,0.06));color:var(--ui-ink,#e8ecf2);}",
      ".sp-mode-opt.active{background:var(--ui-accent-soft,rgba(122,167,248,0.15));color:var(--ui-accent,#7aa7f8);font-weight:600;}",
      ".sp-mode-opt svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;}",
      ".sp-ai-paste{margin-top:8px;display:flex;flex-direction:column;gap:6px;}",
      ".sp-ai-paste textarea{width:100%;min-height:74px;padding:8px 10px;border-radius:8px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-surface,#fff);color:var(--ui-ink,#181d26);font-size:12px;font-family:ui-monospace,monospace;resize:vertical;box-sizing:border-box;}",
      ".sp-cue-hero{font-size:clamp(38px,4.5vw,52px);font-weight:700;color:var(--ui-ink,#181d26);line-height:1.3;letter-spacing:-0.02em;max-width:860px;}",
      ".sp-cue-hero.is-long{font-size:clamp(24px,2.8vw,34px);line-height:1.42;max-width:820px;}",
      ".sp-cue-sub{font-size:19px;color:var(--ui-sub,#546072);line-height:1.5;max-width:720px;}",
      ".sp-asr-panel{margin-top:12px;padding:10px 14px;border-radius:10px;border:1px solid var(--ui-border,rgba(128,128,128,.22));background:var(--ui-card,rgba(128,128,128,.05));max-width:720px;width:100%;text-align:left;font-size:13.5px;line-height:1.6;}",
      ".sp-asr-scores{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:6px;font-size:12.5px;color:var(--ui-sub,#546072);}",
      ".sp-asr-total{font-size:15px;font-weight:700;color:var(--ui-accent,#2563eb);}",
      ".sp-asr-engine{margin-left:auto;font-size:11px;opacity:.75;}",
      ".sp-asr-diff{font-size:15px;line-height:1.75;word-spacing:2px;}",
      ".sp-asr-w-ok{color:var(--ui-ok,#15803d);font-weight:600;}",
      ".sp-asr-w-low{color:#b45309;border-bottom:1.5px dotted #d97706;}",
      ".sp-asr-w-typo{color:#b45309;background:rgba(245,158,11,.14);border-bottom:1.5px dashed #d97706;border-radius:3px;padding:0 3px;}",
      ".sp-asr-w-typo s{opacity:.65;margin-right:2px;font-size:.88em;}",
      ".sp-asr-w-miss{color:var(--ui-danger,#c0392b);text-decoration:underline wavy var(--ui-danger,#c0392b);text-underline-offset:3px;}",
      ".sp-asr-w-extra{color:var(--ui-danger,#c0392b);text-decoration:line-through;opacity:.72;font-size:.92em;}",
      ".sp-asr-ipa{margin-top:6px;font-family:monospace;font-size:12px;color:var(--ui-sub,#546072);opacity:.9;}",
      ".sp-ctl-btn.is-mic{width:38px;height:38px;border-radius:50%;border:1.5px solid var(--ui-border,rgba(128,128,128,.3));background:var(--ui-card,#fff);color:var(--ui-ink,#181d26);padding:0;}",
      ".sp-ctl-btn.is-mic:hover{border-color:#e11d48;color:#e11d48;}",
      ".sp-ctl-btn.is-mic.is-rec{background:#e11d48;border-color:#e11d48;color:#fff;box-shadow:0 0 0 5px rgba(225,29,72,.22);}",
      ".sp-ctl-btn.is-mic svg{width:17px;height:17px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}",

      ".sp-prosody-hero{font-family:var(--ui-serif,Georgia,serif);font-size:clamp(28px,3.6vw,42px);line-height:1.58;color:var(--ui-ink,#181d26);max-width:880px;}",
      ".sp-tok-stress{font-weight:700;color:var(--ui-ink,#181d26);}",
      ".sp-tok-nuclear{font-weight:700;color:var(--ui-accent,#1e46b8);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px;}",
      ".sp-tok-weak{font-size:0.86em;font-weight:400;color:var(--ui-dim,#7b8698);}",
      ".sp-link-arc{color:var(--ui-accent,#1e46b8);font-weight:600;padding:0 1px;}",
      ".sp-elide{opacity:0.35;text-decoration:line-through;text-decoration-style:dotted;}",
      ".sp-prosody-ipa{font-size:16px;color:var(--ui-dim,#7b8698);font-family:var(--ui-ipa,ui-monospace,SFMono-Regular,monospace);max-width:820px;line-height:1.6;}",

      ".sp-scenario-hero{font-size:clamp(24px,3vw,32px);font-weight:600;line-height:1.55;color:var(--ui-ink,#181d26);max-width:840px;}",
      ".sp-ta-open{width:min(740px,100%);min-height:130px;border:none;border-top:1px solid var(--ui-rule,#e4e8ee);border-bottom:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);color:var(--ui-ink,#181d26);padding:16px 20px;font-size:16px;line-height:1.65;resize:vertical;outline:none;font-family:inherit;text-align:left;}",
      ".sp-ta-open:focus{background:var(--ui-sheet,#ffffff);border-color:var(--ui-accent-bd,rgba(30,70,184,0.44));}",

      ".sp-kb-open{width:min(640px,100%);display:flex;gap:8px;margin-top:4px;}",
      ".sp-input{flex:1;height:46px;border:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);color:var(--ui-ink,#181d26);border-radius:5px;padding:0 16px;font-size:18px;outline:none;}",
      ".sp-input:focus{border-color:var(--ui-accent-bd,rgba(30,70,184,0.44));background:var(--ui-sheet,#ffffff);}",

      ".sp-fb-open{width:min(680px,100%);border-left:2px solid var(--ui-accent-bd,rgba(30,70,184,0.44));background:var(--ui-subtle,#fafbfc);padding:14px 18px;font-size:14.5px;line-height:1.65;color:var(--ui-ink,#181d26);display:flex;flex-direction:column;gap:6px;text-align:left;}",
      ".sp-fb-open.is-ok{border-left-color:var(--ui-teal,#0f766e);}",
      ".sp-fb-open.is-warn{border-left-color:var(--ui-danger,#b91c1c);}",
      ".sp-fb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;}",

      /* Full-Width Docked Bottom Control Bar (like 精听 Transport Bar) */
      ".sp-dock-bar{flex-shrink:0;min-height:48px;padding:8px 20px;border-top:1px solid var(--ui-rule-soft,#e4e8ee);background:transparent;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;}",
      ".sp-dock-left{display:flex;align-items:center;justify-content:flex-start;gap:8px;}",
      ".sp-dock-center{display:flex;align-items:center;justify-content:center;gap:10px;}",
      "#studyOverlay.is-speak-mode .study-meta,#studyOverlay.is-speak-mode .study-stage-bar{display:none!important;}",
      ".sp-ctl-btn{height:28px;min-width:28px;padding:0 7px;border-radius:5px;border:1px solid transparent;background:transparent;color:var(--ui-sub,#7b8698);font-size:12px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;position:relative;transition:background .12s,color .12s,border-color .12s,opacity .12s;}",
      ".sp-ctl-btn:hover{background:var(--ui-wash,rgba(255,255,255,0.06));color:var(--ui-ink,#e6eaf2);}",
      ".sp-ctl-btn svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0;}",
      ".sp-ctl-btn.is-on{background:var(--ui-accent-soft,rgba(59,130,246,0.14));border-color:var(--ui-accent-bd,rgba(59,130,246,0.35));color:var(--ui-accent,#60a5fa);}",
      ".sp-ctl-btn.is-play{width:36px;height:36px;padding:0;border-radius:50%;background:var(--ui-accent,#3b82f6);color:var(--ui-accent-ink,#0f172a);border-color:transparent;}",
      ".sp-ctl-btn.is-play:hover{opacity:0.9;background:var(--ui-accent,#3b82f6);color:var(--ui-accent-ink,#0f172a);}",
      ".sp-ctl-btn.is-play.is-playing{background:var(--ui-danger,#ef4444);color:#ffffff;}",
      ".sp-ctl-btn.is-play svg{width:15px;height:15px;stroke:none;fill:currentColor;transform:translateX(1px);}",
      ".sp-ctl-btn.is-play.is-playing svg{transform:none;}",
      ".sp-ctl-btn.is-warn:hover{background:rgba(245,158,11,0.14);color:#fbbf24;}",
      ".sp-ctl-btn.is-ok:hover{background:rgba(16,185,129,0.14);color:#34d399;}",
      ".sp-ctl-dot{position:absolute;top:3px;right:3px;width:5px;height:5px;border-radius:50%;background:#10b981;}",
      ".sp-native-dot{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 0 2px rgba(52,211,153,.28);flex-shrink:0;}",
      ".sp-native-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--ui-border);background:transparent;color:var(--ui-sub);font-size:12px;font-weight:500;cursor:pointer;transition:all .14s;}",
      ".sp-native-btn:hover{border-color:var(--ui-accent,#3b82f6);color:var(--ui-text);}",
      ".sp-native-btn.has-audio{border-color:rgba(16,185,129,.42);background:rgba(16,185,129,.10);color:#10b981;}",
      ".sp-audio-drop{border:1.5px dashed var(--ui-border);border-radius:10px;padding:12px 14px;text-align:center;cursor:pointer;transition:border-color .15s,background .15s;background:rgba(148,163,184,.04);}",
      ".sp-audio-drop:hover,.sp-audio-drop.is-over{border-color:var(--ui-accent,#3b82f6);background:rgba(59,130,246,.07);}",
      ".sp-audio-drop-title{font-size:13px;font-weight:600;color:var(--ui-text);}",
      ".sp-audio-drop-sub{font-size:11.5px;color:var(--ui-dim);margin-top:3px;}",
      ".sp-audio-pill{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:4px 10px;border-radius:999px;background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.35);color:#10b981;font-size:12px;font-weight:600;}",
      ".sp-ls-time{font-size:11px;font-family:ui-monospace,monospace;color:#10b981;margin-left:6px;opacity:.88;}",
      ".sp-chunk-meta{display:inline-flex;align-items:center;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:6px;font-size:12px;color:var(--ui-dim);}",
      ".sp-chunk-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.28);color:#60a5fa;font-size:11.5px;font-weight:600;cursor:pointer;}",
      ".sp-chunk-pill:hover{background:rgba(59,130,246,.22);}",
      ".sp-chunk-pill.is-ai{background:rgba(168,85,247,.12);border-color:rgba(168,85,247,.32);color:#c084fc;}",
      ".sp-mini-link{background:none;border:none;padding:2px 5px;color:var(--ui-dim);font-size:11.5px;cursor:pointer;border-radius:4px;}",
      ".sp-mini-link:hover{color:var(--ui-text);background:rgba(148,163,184,.12);}",
      ".sp-ai-swap-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:7px;border:1px solid rgba(168,85,247,.38);background:rgba(168,85,247,.10);color:#c084fc;font-size:12px;font-weight:600;cursor:pointer;transition:all .14s;}",
      ".sp-ai-swap-btn:hover{background:rgba(168,85,247,.18);border-color:rgba(168,85,247,.55);}",
      ".sp-ai-swap-btn:disabled{opacity:.55;cursor:wait;}",
      ".sp-mic-hero{width:46px;height:46px;padding:0;border-radius:50%;border:none;background:var(--ui-accent,#1e46b8);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;position:relative;box-shadow:0 6px 16px rgba(30,70,184,.26),inset 0 1px 0 rgba(255,255,255,.24);transition:transform .14s ease,box-shadow .16s ease,background .16s ease;}",
      ".sp-mic-hero:hover{transform:translateY(-1px);box-shadow:0 8px 20px rgba(30,70,184,.32),0 0 0 5px rgba(30,70,184,.10),inset 0 1px 0 rgba(255,255,255,.28);}",
      ".sp-mic-hero:active{transform:scale(.95);}",
      ".sp-mic-hero.is-live{background:var(--ui-danger,#c0392b);box-shadow:0 6px 18px rgba(192,57,43,.30),0 0 0 6px rgba(192,57,43,.14);animation:spMicHalo 1.3s ease-in-out infinite;}",
      "@keyframes spMicHalo{0%,100%{box-shadow:0 6px 18px rgba(192,57,43,.28),0 0 0 4px rgba(192,57,43,.14);}50%{box-shadow:0 6px 20px rgba(192,57,43,.34),0 0 0 9px rgba(192,57,43,.06);}}",
      ".sp-mic-bars{display:inline-flex;align-items:center;gap:2.5px;height:16px;}",
      ".sp-mic-bars i{display:block;width:2.5px;height:6px;border-radius:2px;background:#fff;}",
      ".sp-mic-hero.is-live .sp-mic-bars i:nth-child(1){animation:spWv .65s infinite ease-in-out;}",
      ".sp-mic-hero.is-live .sp-mic-bars i:nth-child(2){animation:spWv .65s .14s infinite ease-in-out;}",
      ".sp-mic-hero.is-live .sp-mic-bars i:nth-child(3){animation:spWv .65s .28s infinite ease-in-out;}",
      "@keyframes spWv{0%,100%{height:5px;}50%{height:16px;}}",
      ".sp-dock-right{display:flex;align-items:center;justify-content:flex-end;gap:8px;}",

      ".sp-drawer{width:256px;flex-shrink:0;border-left:1px solid var(--ui-rule,#e4e8ee);background:var(--ui-subtle,#fafbfc);padding:16px;overflow-y:auto;display:flex;flex-direction:column;gap:16px;}",
      ".sp-drawer.is-closed{display:none;}",
      ".sp-dr-sec{display:flex;flex-direction:column;gap:8px;padding-bottom:14px;border-bottom:1px solid var(--ui-rule-soft,#eef1f5);}",
      ".sp-dr-sec:last-child{border-bottom:none;padding-bottom:0;}",
      ".sp-dr-title{font-size:11.5px;font-weight:600;color:var(--ui-dim,#7b8698);}",
      ".sp-dr-txt{font-size:12.5px;line-height:1.6;color:var(--ui-sub,#546072);}",
      "@media (max-width: 760px){.sp-tree-side{width:190px;flex:0 0 190px;}.sp-cue-hero{font-size:30px;}.sp-prosody-hero{font-size:24px;}.sp-open-stage{padding:24px 18px;}.sp-dock-bar{grid-template-columns:1fr;justify-items:center;padding:12px 14px;}.sp-dock-left,.sp-dock-right{justify-content:center;}}"
    ].join("\n");
    var st = document.createElement("style");
    st.id = "ldFsiSpeakingCss";
    st.textContent = css;
    document.head.appendChild(st);
  }

  /* -------------------- Sync Minimal Top Bar -------------------- */
  function syncCtrlBar() {
    var sel = document.getElementById("speakSubModeSel");
    if (sel) {
      if (sel.value !== state.subMode) sel.value = state.subMode;
    }
    var tabs = document.getElementById("speakSubTabs");
    if (tabs) {
      tabs.style.display = "inline-flex";
      var btns = tabs.querySelectorAll("[data-spmode]");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle("active", btns[i].getAttribute("data-spmode") === state.subMode);
      }
    }
    var sep = document.getElementById("speakSep");
    if (sep) sep.style.display = "inline-block";

    var scope = document.getElementById("studyScopeText");
    var counter = document.getElementById("studyCounterText");
    var fill = document.getElementById("studyProgressFill");
    if (scope) {
      scope.textContent = state.activeScopeLabel + (state.autoMatchedCount > 0 ? " · 自动抽取 " + state.autoMatchedCount + " 语块" : "");
    }
    if (counter) {
      if (state.subMode === "drill") {
        counter.textContent = state.drillPass + " / " + state.drillQueue.length;
      } else {
        counter.textContent = (state.patternIdx + 1) + " / " + PATTERNS.length;
      }
    }
    if (fill) {
      var pct = (state.subMode === "drill" && state.drillQueue.length)
        ? Math.round((state.drillPass / state.drillQueue.length) * 100) : 0;
      fill.style.width = pct + "%";
    }
  }

  /* -------------------- Left Folder-Tree Sidebar (Aligned with 精听/精读) -------------------- */
  function renderFolderTree(srs) {
    var store = loadCustomStore();
    var grouped = {};
    for (var i = 0; i < PATTERNS.length; i++) {
      var t = PATTERNS[i].theme || "日常社交";
      if (!grouped[t]) grouped[t] = [];
      grouped[t].push({ pat: PATTERNS[i], idx: i });
    }
    var now = Date.now();
    var dueCount = 0;
    var recentCount = 0;
    for (var m = 0; m < PATTERNS.length; m++) {
      var r0 = srs.items[PATTERNS[m].id];
      if (r0 && r0.nextDue && r0.nextDue <= now) dueCount++;
      if (r0 && r0.lastTs) recentCount++;
    }

    var chevRight = '<svg style="width:11px;height:11px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';
    var chevDown = '<svg style="width:11px;height:11px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    var editSvg = '<svg style="width:11px;height:11px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
    var sidebarSvg = '<svg style="width:13px;height:13px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>';

    // Top Quick-View rows (exact match to 精听/精读)
    var quickHtml =
      '<div class="sp-tree-item' + (state.quickView === "all" ? " active" : "") + '" role="button" tabindex="0" data-sp-qv="all">' +
        '<span class="sp-tree-left"><span class="sp-tree-dot" style="background:var(--ui-accent);"></span><span class="sp-tree-name">全部句型</span></span>' +
        '<span class="sp-tree-right"><span class="sp-tree-cnt">' + PATTERNS.length + '</span></span>' +
      '</div>' +
      '<div class="sp-tree-item' + (state.quickView === "due" ? " active" : "") + '" role="button" tabindex="0" data-sp-qv="due">' +
        '<span class="sp-tree-left"><span class="sp-tree-dot" style="background:var(--ui-amber);"></span><span class="sp-tree-name">待复习</span></span>' +
        '<span class="sp-tree-right"><span class="sp-tree-cnt">' + dueCount + '</span></span>' +
      '</div>' +
      '<div class="sp-tree-item' + (state.quickView === "recent" ? " active" : "") + '" role="button" tabindex="0" data-sp-qv="recent">' +
        '<span class="sp-tree-left"><span class="sp-tree-dot" style="background:var(--ui-ok,var(--ui-teal));"></span><span class="sp-tree-name">最近练习</span></span>' +
        '<span class="sp-tree-right"><span class="sp-tree-cnt">' + recentCount + '</span></span>' +
      '</div>' +
      '<div class="sp-tree-sep"></div>';

    // Build ordered theme list from store.themes + any extra theme in PATTERNS
    var themeList = [];
    var seen = {};
    for (var ti = 0; ti < store.themes.length; ti++) {
      var tm = store.themes[ti];
      if (!tm || !tm.name || seen[tm.name]) continue;
      seen[tm.name] = true;
      themeList.push(tm);
    }
    Object.keys(grouped).forEach(function (gn) {
      if (!seen[gn]) {
        seen[gn] = true;
        themeList.push({ name: gn, color: THEME_COLORS[themeList.length % THEME_COLORS.length], builtin: false });
      }
    });

    var treeHtml = "";
    for (var k = 0; k < themeList.length; k++) {
      var tObj = themeList[k];
      var name = tObj.name;
      var list = grouped[name] || [];
      var isOpen = !!state.expandedThemes[name];
      var delBtn = !tObj.builtin ? '<button class="sp-tree-act-btn" type="button" data-sp-del-theme="' + esc(name) + '" title="删除主题">×</button>' : '';

      treeHtml += '<div class="sp-tree-item" role="button" tabindex="0" data-sp-folder="' + esc(name) + '">' +
        '<span class="sp-tree-left">' +
          '<span class="sp-tree-tgl">' + (isOpen ? chevDown : chevRight) + '</span>' +
          '<span class="sp-tree-sq" style="background:' + esc(tObj.color || "#82b4f6") + ';"></span>' +
          '<span class="sp-tree-name">' + esc(name) + '</span>' +
        '</span>' +
        '<span class="sp-tree-right">' +
          '<span class="sp-tree-cnt has-acts">' + list.length + '</span>' +
          '<span class="sp-tree-acts">' +
            '<button class="sp-tree-act-btn" type="button" data-sp-add-pat="' + esc(name) + '" title="在此主题下新增句型">+</button>' +
            '<button class="sp-tree-act-btn" type="button" data-sp-ren-theme="' + esc(name) + '" title="重命名主题">' + editSvg + '</button>' +
            delBtn +
          '</span>' +
        '</span>' +
      '</div>';

      if (isOpen) {
        treeHtml += '<div class="sp-tree-branch">';
        if (!list.length) {
          treeHtml += '<div class="sp-tree-item is-sub" style="opacity:0.55;cursor:default;"><span class="sp-tree-name">暂无句型，点 + 添加</span></div>';
        } else {
          for (var j = 0; j < list.length; j++) {
            var item = list[j];
            var rec = srs.items[item.pat.id];
            var isDue = !!(rec && rec.nextDue && rec.nextDue <= now);
            var isCur = item.idx === state.patternIdx && state.quickView !== "due" && state.quickView !== "recent";
            var isCurMatch = item.idx === state.patternIdx;
            var patActs = item.pat._custom
              ? '<span class="sp-tree-acts">' +
                  '<button class="sp-tree-act-btn" type="button" data-sp-edit-pat="' + esc(item.pat.id) + '" title="编辑句型">' + editSvg + '</button>' +
                  '<button class="sp-tree-act-btn" type="button" data-sp-del-pat="' + esc(item.pat.id) + '" title="删除句型">×</button>' +
                '</span>'
              : '';
            treeHtml += '<div class="sp-tree-item is-sub' + (isCurMatch ? " active" : "") + '" role="button" tabindex="0" data-sp-pick="' + item.idx + '">' +
              '<span class="sp-tree-left">' +
                '<span class="sp-tree-name">' + esc(item.pat.zh) + '</span>' +
              '</span>' +
              '<span class="sp-tree-right">' +
                (isDue ? '<span class="sp-tree-due-dot" title="待复习"></span>' : '') +
                '<span class="sp-tree-cnt' + (item.pat._custom ? ' has-acts' : '') + '">' + ((rec && rec.reps) ? rec.reps : 0) + '</span>' +
                patActs +
              '</span>' +
            '</div>';
          }
        }
        treeHtml += '</div>';
      }
    }

    var _srcMap = { upto: "截至当前区间", before: "区间前复习", auto: "当前区间", yellow: "标黄词", learned: "已背词", preset: "预设/自定义" }; var srcLabel = _srcMap[state.sourceMode] || "截至当前区间";
    return '<aside class="sp-tree-side">' +
      '<div class="sp-tree-head">' +
        '<span>口语目录</span>' +
        '<span class="sp-tree-head-acts">' +
          '<button class="sp-head-add-btn" type="button" data-sp-act="openImport" title="导入句子或新建主题（批量粘贴 / 从精听导入）">+ 导入</button>' +
          '<button class="sp-tree-collapse-btn" type="button" data-sp-act="toggleNav" data-tip="收起目录" data-kbd="[" aria-label="收起目录栏">' + sidebarSvg + '</button>' +
        '</span>' +
      '</div>' +
      '<div class="sp-tree-scroll">' + quickHtml + treeHtml + '</div>' +
      '<div class="sp-tree-foot">' +
        '<span>' + esc(srcLabel) + ' · ' + state.targetRounds + ' 轮</span>' +
        '<span class="sp-tree-foot-val">' + themeList.length + ' 类 · ' + PATTERNS.length + ' 句型</span>' +
      '</div>' +
    '</aside>';
  }


  /* -------------------- v3.7.0 Multi-Format Batch Parser & Optional AI Clean -------------------- */
  function _stripInlineChunk(en) {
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
    return { en: clean.replace(/\s+/g, " ").trim(), chunk: chunk };
  }

  function _hasLatin(s) { return /[A-Za-z]{2,}/.test(String(s || "")); }
  function _hasCjk(s) { return /[\u4e00-\u9fff]/.test(String(s || "")); }

  function _splitCsvLine(line) {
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

  function parseMultiFormatPatterns(rawText) {
    var txt = String(rawText || "").trim();
    if (!txt) return [];
    txt = txt.replace(/^```[a-zA-Z0-9_-]*\s*\r?\n?/, "").replace(/\r?\n?```\s*$/, "").trim();
    var out = [];
    var seen = Object.create(null);

    function pushItem(enRaw, zhRaw, chunkRaw, extra) {
      var st = _stripInlineChunk(enRaw);
      var en = st.en;
      if (!en || !_hasLatin(en) || en.length < 4) return;
      var k = en.toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      var zh = String(zhRaw || "").trim();
      var chunk = String(chunkRaw || st.chunk || "").trim();
      out.push({
        en: en,
        zh: zh,
        chunk: chunk,
        scenario: extra && extra.scenario ? String(extra.scenario).trim() : "",
        drills: extra && Array.isArray(extra.drills) ? extra.drills : null
      });
    }

    if (/^[\[\{]/.test(txt)) {
      try {
        var parsed = JSON.parse(txt);
        var arr = Array.isArray(parsed) ? parsed : (parsed.items || parsed.sentences || parsed.patterns || parsed.list || parsed.data || [parsed]);
        if (Array.isArray(arr)) {
          for (var ji = 0; ji < arr.length; ji++) {
            var it = arr[ji];
            if (typeof it === "string") { pushItem(it, "", ""); continue; }
            if (!it || typeof it !== "object") continue;
            var en = it.en || it.english || it.sentence || it.shadowPlain || it.shadow || it.modelAns || it.text || it.orig || "";
            var zh = it.zh || it.chinese || it.cn || it.meaning || it.translation || it.trans || it.cue || it.title || "";
            var ch = it.chunk || it.target || it.pattern || it.phrase || it.prefix || it.cloze || "";
            if (!en && ch && _hasLatin(ch)) en = ch;
            pushItem(en, zh, ch, it);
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
          var c0 = cols[0] || "", c1 = cols[1] || "", c2 = cols[2] || "";
          if (!_hasLatin(c0) && _hasLatin(c1)) pushItem(c1, c0, c2);
          else pushItem(c0, c1, c2);
          continue;
        }
      }
      if (line.indexOf("\t") !== -1) {
        var tcols = line.split("\t").map(function (c) { return c.trim(); });
        if (/^(en|english|英文|原句)$/i.test(tcols[0])) continue;
        if (!_hasLatin(tcols[0]) && _hasLatin(tcols[1])) pushItem(tcols[1], tcols[0], tcols[2] || "");
        else pushItem(tcols[0], tcols[1] || "", tcols[2] || "");
        continue;
      }
      if (line.indexOf(",") !== -1 && _hasCjk(line)) {
        var ccols = _splitCsvLine(line);
        if (ccols.length >= 2) {
          if (/^(en|english|英文)$/i.test(ccols[0])) continue;
          if (_hasLatin(ccols[0]) && _hasCjk(ccols[1])) { pushItem(ccols[0], ccols[1], ccols[2] || ""); continue; }
          if (_hasCjk(ccols[0]) && _hasLatin(ccols[1])) { pushItem(ccols[1], ccols[0], ccols[2] || ""); continue; }
        }
      }

      var cleanLine = line.replace(/^(?:\d+[\.\)、\)]\s*|[-*•·]\s+)/, "").trim();
      if (!cleanLine) continue;

      var inlineM = cleanLine.match(/^([A-Za-z][^—–\u4e00-\u9fff]{3,}?)\s*(?:—|–|\s+-\s+)\s*([\u4e00-\u9fff].+)$/);
      if (inlineM) { pushItem(inlineM[1], inlineM[2], ""); continue; }
      var parenM = cleanLine.match(/^([A-Za-z][^\u4e00-\u9fff]{3,}?)\s*[（(]([\u4e00-\u9fff][^）)]+)[）)]$/);
      if (parenM) { pushItem(parenM[1], parenM[2], ""); continue; }

      if (_hasLatin(cleanLine) && !_hasCjk(cleanLine)) {
        var nextLine = (i + 1 < lines.length) ? lines[i + 1].replace(/^(?:\d+[\.\)、\)]\s*|[-*•·]\s+)/, "").trim() : "";
        if (nextLine && _hasCjk(nextLine) && !_hasLatin(nextLine.replace(/[A-Za-z0-9]{1,3}/g, ""))) {
          pushItem(cleanLine, nextLine, "");
          i++;
        } else {
          pushItem(cleanLine, "", "");
        }
      }
    }
    return out;
  }

  async function aiCleanSpeakingRaw(rawText) {
    var cfg = getAiCfg();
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
          { role: "system", content: '你是英语口语素材清洗助手。请将用户输入整理为纯 JSON 数组（不要解释文字），每项格式：{"en":"完整英文句","zh":"自然中文意译","chunk":"核心口语句型或词组"}。' },
          { role: "user", content: String(rawText || "").slice(0, 6000) }
        ]
      })
    });
    if (!resp.ok) throw new Error("API 请求失败 (" + resp.status + ")");
    var data = await resp.json();
    var content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || "";
    return content.trim();
  }

  function buildPatternFromImportedItem(it, themeName, idx) {
    var en = String(it.en || "").trim();
    var zh = String(it.zh || "").trim() || en.slice(0, 26);
    var chunk = String(it.chunk || "").trim();
    if (!chunk) {
      var words = en.replace(/[^A-Za-z0-9'\s\-]/g, " ").trim().split(/\s+/).filter(Boolean);
      chunk = words.slice(0, Math.min(4, words.length)).join(" ") + (words.length > 4 ? " ..." : "");
    }
    var skel = chunk.toLowerCase().replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 1; }).slice(0, 4);
    var keys = en.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 3);
    var drills = (Array.isArray(it.drills) && it.drills.length) ? it.drills : [{ cue: zh, hint: en, keys: keys, ans: en }];
    return {
      id: "p_imp_" + Date.now() + "_" + idx + "_" + Math.floor(Math.random() * 999),
      theme: themeName,
      chunk: chunk,
      prefix: chunk.replace(/\.\.\..*$/, "").trim(),
      suffix: /\?$/.test(en) ? "?" : ".",
      slotType: "vp_base",
      zh: zh,
      tag: themeName,
      skeleton: skel.length ? skel : ["i"],
      shadowPlain: en,
      drills: drills,
      scenario: it.scenario || ("请结合「" + zh + "」语境，自然流畅地说出该表达。"),
      modelAns: en,
      audioSource: it.audioSource || "",
      audioId: it.audioId || "",
      audioStart: Number(it.audioStart) || 0,
      audioEnd: Number(it.audioEnd) || 0,
      audioName: it.audioName || "",
      _custom: true
    };
  }

  function renderModal() {
    var m = state.modal;
    if (!m) return "";
    var store = loadCustomStore();
    if (m.type === "addTheme" || m.type === "renameTheme") {
      var title = m.type === "addTheme" ? "新建主题" : "重命名主题";
      var selColor = m.color || THEME_COLORS[store.themes.length % THEME_COLORS.length];
      var colorHtml = THEME_COLORS.map(function (c) {
        return '<button class="sp-color-dot' + (c === selColor ? " is-sel" : "") + '" type="button" data-sp-pick-color="' + c + '" style="background:' + c + ';"></button>';
      }).join("");
      return '<div class="sp-modal-mask" data-sp-modal-mask="1"><div class="sp-modal">' +
        '<div class="sp-modal-head"><span>' + title + '</span><button class="sp-tree-act-btn" type="button" data-sp-modal-close="1">×</button></div>' +
        '<div class="sp-modal-body">' +
          '<div class="sp-field"><label>主题名称</label><input id="spModalThemeName" type="text" value="' + esc(m.value || "") + '" placeholder="例如：听力学门诊 / 学术讨论"></div>' +
          '<div class="sp-field"><label>标识色块</label><div class="sp-color-row">' + colorHtml + '</div></div>' +
        '</div>' +
        '<div class="sp-modal-foot">' +
          '<button class="sp-btn sm" type="button" data-sp-modal-close="1">取消</button>' +
          '<button class="sp-btn primary sm" type="button" data-sp-modal-save="theme" style="height:28px;padding:0 14px;font-size:12px;">保存</button>' +
        '</div>' +
      '</div></div>';
    }
    if (m.type === "addPattern" || m.type === "editPattern") {
      var pTitle = m.type === "addPattern" ? "新增口语句型" : "编辑口语句型";
      var themeOpts = store.themes.map(function (t) {
        return '<option value="' + esc(t.name) + '"' + (t.name === m.theme ? " selected" : "") + '>' + esc(t.name) + '</option>';
      }).join("");
      return '<div class="sp-modal-mask" data-sp-modal-mask="1"><div class="sp-modal">' +
        '<div class="sp-modal-head"><span>' + pTitle + '</span><button class="sp-tree-act-btn" type="button" data-sp-modal-close="1">×</button></div>' +
        '<div class="sp-modal-body">' +
          '<div class="sp-field"><label>所属主题</label><select id="spModalPatTheme">' + themeOpts + '</select></div>' +
          '<div class="sp-field"><label>中文名称</label><input id="spModalPatZh" type="text" value="' + esc(m.zh || "") + '" placeholder="例如：解释检查结果"></div>' +
          '<div class="sp-field"><label>核心句型骨架</label><input id="spModalPatChunk" type="text" value="' + esc(m.chunk || "") + '" placeholder="例如：What this shows is that ..."></div>' +
          '<div class="sp-field"><label>跟读范句（英文完整句）</label><input id="spModalPatShadow" type="text" value="' + esc(m.shadowPlain || "") + '" placeholder="例如：What this shows is that your hearing is within normal limits."></div>' +
          '<div class="sp-field"><label>替换操练项（每行一条：中文提示 | 英文提示 | 完整句，可留空自动生成）</label><textarea id="spModalPatDrills" rows="3" placeholder="左耳高频略降 | slight dip in high frequencies | What this shows is that there is a slight dip in high frequencies.">' + esc(m.drillsText || "") + '</textarea></div>' +
          '<div class="sp-field"><label>情境任务（选填）</label><input id="spModalPatScen" type="text" value="' + esc(m.scenario || "") + '" placeholder="例如：向患者温和地解释听力图结果"></div>' +
        '</div>' +
        '<div class="sp-modal-foot">' +
          '<button class="sp-btn sm" type="button" data-sp-modal-close="1">取消</button>' +
          '<button class="sp-btn primary sm" type="button" data-sp-modal-save="pattern" style="height:28px;padding:0 14px;font-size:12px;">保存句型</button>' +
        '</div>' +
      '</div></div>';
    }
    if (m.type === "import") {
      var tab = m.tab || "batch";
      var allThemes = store.themes.map(function (t) { return t.name; });
      var defTheme = m.theme || (allThemes.length ? allThemes[0] : "精听与导入");
      var themeOpts = '<option value="__NEW__">+ 自动新建主题…</option>' + allThemes.map(function (tn) {
        return '<option value="' + esc(tn) + '"' + (tn === defTheme ? " selected" : "") + '>' + esc(tn) + '</option>';
      }).join("");
      var bodyHtml = "";
      var footHtml = "";

      if (tab === "batch") {
        var parsedCnt = parseMultiFormatPatterns(m.rawText || "").length;
        var _af = m.audioFile || null;
        var _subItems = Array.isArray(m.subItems) ? m.subItems : [];
        bodyHtml =
          '<div class="sp-field"><label>导入到主题</label>' +
            '<div style="display:flex;gap:8px;">' +
              '<select id="spImpThemeSel" style="flex:1;">' + themeOpts + '</select>' +
              '<input id="spImpNewTheme" type="text" placeholder="输入新主题名可自动新建（选填）" value="' + esc(m.newTheme || "") + '" style="flex:1;">' +
            '</div>' +
          '</div>' +
          '<div class="sp-field">' +
            '<div class="sp-audio-drop" id="spImpAudioDrop">' +
              '<div class="sp-audio-drop-title">🎵 拖入或点击选择原声音视频（可同时拖入 .srt / .vtt / .lrc 字幕）</div>' +
              '<div class="sp-audio-drop-sub">支持 MP3 / WAV / M4A / OGG / MP4 / WebM；带字幕自动按句切原声，不带字幕也可直接配下方台词</div>' +
              (_af || _subItems.length ? '<div class="sp-audio-pill"><span class="sp-native-dot"></span>' +
                (_af ? ('原声：' + esc(_af.name)) : '未选音频') +
                (_subItems.length ? (' · 已解析 ' + _subItems.length + ' 句时间轴字幕') : '') +
              '</div>' : '') +
              '<input type="file" id="spImpAudioFiles" multiple accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.aac,.mp4,.webm,.srt,.vtt,.lrc" style="display:none;">' +
            '</div>' +
          '</div>' +
          '<div class="sp-field"><label>台词文本（选填：已拖入字幕时可留空，或直接粘贴多格式台词）</label>' +
            '<textarea id="spImpRaw" rows="6" placeholder="支持以下任意格式（免 API 自动识别）：&#10;1) 双行交替：一行英文 + 一行中文（支持 **核心语块** 标记）&#10;2) 竖线/Tab/CSV：英文原句 | 中文翻译 | 句型骨架(可选)&#10;3) Markdown 表格 / JSON 数组">' + esc(m.rawText || "") + '</textarea>' +
          '</div>' +
          '<div class="sp-imp-bar">' +
            '<span class="sp-imp-cnt" id="spImpCount">' + (parsedCnt ? ("已自动识别 " + parsedCnt + " 条") : "粘贴后自动识别条数") + '</span>' +
            '<button class="sp-btn sm" type="button" data-sp-imp-clean="1"' + (m.cleaning ? " disabled" : "") + '>' + (m.cleaning ? "AI 清洗中…" : "AI 清洗整理") + '</button>' +
          '</div>' +
          (m.errMsg ? '<div class="sp-imp-hint" style="color:var(--ui-danger,#dc2626);">' + esc(m.errMsg) + '</div>' : '');
        footHtml =
          '<button class="sp-btn sm" type="button" data-sp-modal-close="1">取消</button>' +
          '<button class="sp-btn primary sm" type="button" data-sp-modal-save="importBatch">导入到口语</button>';
      } else {
        var mats = Array.isArray(m.listenMaterials) ? m.listenMaterials : [];
        var selId = m.listenId || (mats[0] ? mats[0].id : "");
        var curMat = mats.find(function (x) { return x.id === selId; }) || mats[0] || null;
        var q = String(m.listenQuery || "").trim().toLowerCase();
        var checkedMap = m.listenChecked || {};
        var segRows = "";
        var selCount = 0;
        if (curMat) {
          for (var si = 0; si < curMat.segments.length; si++) {
            var sg = curMat.segments[si];
            if (q && sg.en.toLowerCase().indexOf(q) === -1 && (sg.zh || "").toLowerCase().indexOf(q) === -1) continue;
            var isChk = checkedMap[si] !== false;
            if (isChk) selCount++;
            segRows += '<label class="sp-ls-row">' +
              '<input type="checkbox" data-sp-ls-chk="' + si + '"' + (isChk ? " checked" : "") + '>' +
              '<div><div class="sp-ls-en">' + esc(sg.en) + (sg.end > sg.start ? '<span class="sp-ls-time">' + fmtSec(sg.start) + '–' + fmtSec(sg.end) + '</span>' : '') + '</div>' + (sg.zh ? '<div class="sp-ls-zh">' + esc(sg.zh) + '</div>' : '') + '</div>' +
            '</label>';
          }
        }
        var matOpts = mats.length
          ? mats.map(function (mt) { return '<option value="' + esc(mt.id) + '"' + (mt.id === selId ? " selected" : "") + '>' + esc(mt.title) + ' (' + mt.count + ' 句)</option>'; }).join("")
          : '<option value="">暂无精听材料（请先在「精听」页导入带字幕音视频）</option>';
        bodyHtml =
          '<div class="sp-field"><label>选择精听材料</label><select id="spImpListenSel">' + matOpts + '</select></div>' +
          '<div class="sp-field"><label>导入到主题（留空则按材料名自动建主题）</label>' +
            '<div style="display:flex;gap:8px;">' +
              '<select id="spImpThemeSel" style="flex:1;">' + themeOpts + '</select>' +
              '<input id="spImpNewTheme" type="text" placeholder="' + esc(curMat ? curMat.title : "新主题名") + '" value="' + esc(m.newTheme || "") + '" style="flex:1;">' +
            '</div>' +
          '</div>' +
          (m.listenLoading
            ? '<div class="sp-imp-hint">正在读取精听字幕库…</div>'
            : (curMat
              ? '<div class="sp-imp-bar">' +
                  '<input id="spImpListenSearch" type="text" placeholder="筛选句子…" value="' + esc(m.listenQuery || "") + '" style="flex:1;min-width:140px;height:28px;border:1px solid var(--ui-rule);border-radius:5px;padding:0 8px;background:var(--ui-subtle);color:var(--ui-ink);font-size:12px;">' +
                  '<div style="display:flex;gap:6px;">' +
                    '<button class="sp-btn sm" type="button" data-sp-ls-bulk="all" style="height:26px;padding:0 8px;">全选</button>' +
                    '<button class="sp-btn sm" type="button" data-sp-ls-bulk="none" style="height:26px;padding:0 8px;">清空</button>' +
                  '</div>' +
                '</div>' +
                '<div class="sp-ls-list">' + (segRows || '<div class="sp-imp-hint" style="padding:12px;text-align:center;">无匹配句子</div>') + '</div>' +
                '<div class="sp-imp-cnt" id="spImpLsCount">已选 ' + selCount + ' / ' + curMat.segments.length + ' 句</div>'
              : '<div class="sp-imp-hint">还没有检测到精听字幕。请先在顶部「精听」页面加载音视频字幕，回来即可一键导入。</div>'));
        footHtml =
          '<button class="sp-btn sm" type="button" data-sp-modal-close="1">取消</button>' +
          '<button class="sp-btn primary sm" type="button" data-sp-modal-save="importListen"' + (!selCount ? " disabled" : "") + '>导入选中句子 (' + selCount + ')</button>';
      }

      return '<div class="sp-modal-mask" data-sp-modal-mask="1"><div class="sp-modal wide">' +
        '<div class="sp-modal-head"><span>导入句子与句型</span><button class="sp-tree-act-btn" type="button" data-sp-modal-close="1">×</button></div>' +
        '<div class="sp-mtabs">' +
          '<button class="sp-mtab' + (tab === "batch" ? " active" : "") + '" type="button" data-sp-imp-tab="batch">原声 / 文本导入</button>' +
          '<button class="sp-mtab' + (tab === "listen" ? " active" : "") + '" type="button" data-sp-imp-tab="listen">从精听导入（自带原声）</button>' +
        '</div>' +
        '<div class="sp-modal-body">' + bodyHtml + '</div>' +
        '<div class="sp-modal-foot" style="justify-content:space-between;align-items:center;">' +
          '<div style="display:flex;gap:12px;align-items:center;">' +
            '<button class="sp-txt-link" type="button" data-sp-act="aiDailyChunkPack"' + (state.aiDailyPackLoading ? ' disabled' : '') + '>' + (state.aiDailyPackLoading ? '生成中…' : '从词库生成今日语块') + '</button>' +
            '<button class="sp-txt-link" type="button" data-sp-act="pickNativeAudio">为当前句配原声</button>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' + footHtml + '</div>' +
        '</div>' +
      '</div></div>';
    }
    if (m.type === "deleteTheme" || m.type === "deletePattern") {
      var dMsg = m.type === "deleteTheme"
        ? "确定删除自定义主题「" + m.name + "」及其下所有自定义句型吗？"
        : "确定删除自定义句型「" + m.name + "」吗？";
      return '<div class="sp-modal-mask" data-sp-modal-mask="1"><div class="sp-modal">' +
        '<div class="sp-modal-head"><span>确认删除</span><button class="sp-tree-act-btn" type="button" data-sp-modal-close="1">×</button></div>' +
        '<div class="sp-modal-body"><div style="font-size:13px;color:var(--ui-sub);line-height:1.6;">' + esc(dMsg) + '</div></div>' +
        '<div class="sp-modal-foot">' +
          '<button class="sp-btn sm" type="button" data-sp-modal-close="1">取消</button>' +
          '<button class="sp-btn sm" type="button" data-sp-modal-confirm-del="1" style="height:28px;padding:0 14px;font-size:12px;border-color:var(--ui-danger-bd);color:var(--ui-danger);background:var(--ui-danger-soft);">删除</button>' +
        '</div>' +
      '</div></div>';
    }
    return "";
  }

  /* -------------------- Practice Header & Collapsible Drawer -------------------- */
  function renderPracticeHeader(pat, withTimer) {
    var sidebarSvg = '<svg style="width:13px;height:13px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>';
    var chevSvg = '<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>';
    var checkSvg = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';
    var modeOpts = [["drill", "操练"], ["shadow", "跟读"], ["output", "情境"]];
    var curLbl = "操练";
    for (var mi = 0; mi < modeOpts.length; mi++) {
      if (modeOpts[mi][0] === state.subMode) { curLbl = modeOpts[mi][1]; break; }
    }
    var popHtml = state.modeMenuOpen
      ? '<div class="sp-mode-pop" id="spModePop">' + modeOpts.map(function (m) {
          var act = m[0] === state.subMode;
          return '<button class="sp-mode-opt' + (act ? ' active' : '') + '" type="button" data-sp-pick-mode="' + m[0] + '"><span>' + m[1] + '</span>' + (act ? checkSvg : '') + '</button>';
        }).join("") + '</div>'
      : '';
    var _as = getPatternAudioSpec(pat, null);
    var _timeTag = (_as && _as.end > _as.start) ? (' ' + fmtSec(_as.start) + '–' + fmtSec(_as.end)) : '';
    return '<div class="sp-head">' +
      '<div class="sp-head-left">' +
        (!state.showNav ? '<button class="sp-tree-expand-btn" type="button" data-sp-act="toggleNav" data-tip="展开目录" data-kbd="[">' + sidebarSvg + '<span>目录</span></button>' : '') +
        '<div class="sp-mode-wrap">' +
          '<button class="sp-mode-trigger' + (state.modeMenuOpen ? ' open' : '') + '" type="button" data-sp-act="toggleModeMenu" data-tip="切换练习模式" data-kbd="Alt+1~3">' +
            '<span>' + curLbl + '</span>' + chevSvg +
          '</button>' +
          popHtml +
        '</div>' +
        (_as ? '<span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#10b981;margin-left:6px;"><span class="sp-native-dot"></span>原声' + _timeTag + '</span>' : '') +
        '<input type="file" id="spQuickAudioFile" accept="audio/*,video/*,.mp3,.wav,.m4a,.ogg,.aac,.mp4,.webm" style="display:none;">' +
      '</div>' +
      '<div class="sp-head-right">' +
        (withTimer && state.timerLimitSec > 0 ? '<span class="sp-timer-num" id="spTimerNum">' + state.timerLimitSec + '.0s</span>' : '') +
        '<button class="sp-more-btn' + (state.showToolsDrawer ? " active" : "") + '" type="button" data-sp-act="toggleDrawer" data-tip="辅助工具" data-kbd="]" aria-label="辅助工具"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>' +
      '</div>' +
      (withTimer && state.timerLimitSec > 0 ? '<div class="sp-timer-track"><div class="sp-timer-fill" id="spTimerFill" style="width:100%;"></div></div>' : '') +
    '</div>';
  }

  function renderToolsDrawer(pat) {
    if (!state.showToolsDrawer) return '<aside class="sp-drawer is-closed"></aside>';
    var p = state.showProsody ? annotateProsody(pat.shadowPlain) : null;
    var srcLabel = state.sourceMode === "yellow" ? "仅标黄词" : (state.sourceMode === "preset" ? "精选预设" : "当前词表自动抽取");
    var _st = loadCustomStore();
    var _skObj = (_st && _st.aiSkeletonCache && _st.aiSkeletonCache[pat.id]) ? _st.aiSkeletonCache[pat.id] : null;
    var _hasAi = !!(_skObj || (_st && _st.aiDrillsCache && _st.aiDrillsCache[pat.id] && _st.aiDrillsCache[pat.id].length));
    var _subLinks = [];
    if (_skObj && _skObj.slotRule) _subLinks.push('<span>槽位：' + esc(_skObj.slotRule) + '</span>');
    if (_hasAi) _subLinks.push('<button class="sp-txt-link" type="button" data-sp-act="resetAiSkeleton">还原</button>');
    if (state.subMode === "drill" && state.drillQueue.length > 1) _subLinks.push('<button class="sp-txt-link" type="button" data-sp-act="blockDrill">跳过此条</button>');

    return '<aside class="sp-drawer">' +
      '<div class="sp-dr-sec">' +
        '<div class="sp-dr-title">快捷操作</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button class="sp-btn sm" type="button" data-sp-act="aiSwapChunks"' + (state.aiSwapping ? ' disabled' : '') + '>' + (state.aiSwapping ? 'AI 切槽中…' : 'AI 切槽换词') + '</button>' +
          '<button class="sp-btn sm' + (state.showKbInput ? " active" : "") + '" type="button" data-sp-act="toggleKb" data-tip="打字校验" data-kbd="K">打字校验</button>' +
        '</div>' +
        (_subLinks.length ? '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--ui-dim);">' + _subLinks.join('<span style="opacity:0.45;">·</span>') + '</div>' : '') +
        (state.showAiPasteBox ? '<div class="sp-ai-paste">' +
          '<textarea id="spAiJsonPaste" placeholder="粘贴外部 AI 返回的 JSON，一键应用并永久缓存…"></textarea>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<button class="sp-btn sm primary" type="button" data-sp-act="applyAiJson">应用 JSON</button>' +
            '<button class="sp-txt-link" type="button" data-sp-act="closeAiPaste">收起</button>' +
          '</div>' +
        '</div>' : '') +
      '</div>' +
      '<div class="sp-dr-sec">' +
        '<div class="sp-dr-title">本主题范句与韵律参考</div>' +
        '<div class="sp-dr-txt">' + (p ? p.lineHtml : esc(pat.shadowPlain)) + '</div>' +
        (p ? '<div style="font-size:12px;color:var(--ui-dim);font-family:ui-monospace,monospace;">' + esc(p.ipaLine) + '</div>' : '') +
      '</div>' +
      '<div class="sp-dr-sec">' +
        '<div class="sp-dr-title">快捷键</div>' +
        '<div class="sp-kbd-grid">' +
          '<span class="sp-kbd">Space</span><span>播原声 / 听参考声</span>' +
          '<span class="sp-kbd">R</span><span>听参考答案 / 听范句</span>' +
          '<span class="sp-kbd">1 / 2</span><span>卡壳重来 / 流畅下一题</span>' +
          '<span class="sp-kbd">[ / ]</span><span>收展左侧目录 / 辅助工具</span>' +
          '<span class="sp-kbd">↑ / ↓</span><span>切换上下主题句型</span>' +
          '<span class="sp-kbd">L / ±</span><span>跟读循环 / 切换倍速</span>' +
          '<span class="sp-kbd">K</span><span>打字校验</span>' +
          '<span class="sp-kbd">Alt+1~3</span><span>切换操练 / 跟读 / 情境</span>' +
        '</div>' +
      '</div>' +
      '<div class="sp-dr-sec">' +
        '<div class="sp-dr-title">当前题源与配置</div>' +
        '<div class="sp-dr-txt">题源：' + esc(srcLabel) + '<br>强度：每组 ' + state.targetRounds + ' 轮<br>韵律谱：' + (state.showProsody ? "开启" : "关闭") + '</div>' +
      '</div>' +
    '</aside>';
  }

  /* -------------------- Borderless Open Stage + Docked Bottom Transport Bar -------------------- */
  function renderDrillStage(pat) {
    if (!state.drillQueue.length) buildDrillQueue(pat);
    var cur = state.drillQueue[state.drillPos] || state.drillQueue[0];
    var idxNum = state.drillPass + 1 > state.drillQueue.length ? state.drillQueue.length : state.drillPass + 1;
    var metaParts = [idxNum + " / " + state.drillQueue.length];
    var _stDrill = loadCustomStore();
    var _aiSk = (_stDrill && _stDrill.aiSkeletonCache && _stDrill.aiSkeletonCache[pat.id]) ? _stDrill.aiSkeletonCache[pat.id] : null;
    if (cur.isSrs) metaParts.push("穿插");
    if (cur.item.tier && !cur.isSrs) metaParts.push(cur.item.tier);
    if (cur.item.srcWord) metaParts.push(cur.item.srcWord);
    var _skRaw = (_aiSk && _aiSk.skeleton && !cur.isSrs) ? _aiSk.skeleton : pat.chunk;
    var _skHtml = esc(_skRaw).replace(/\[___\]|_{3,}/g, '<span class="sp-slot-gap">___</span>');

    var fbHtml = "";
    if (state.lastFeedback) {
      var ap = state.showProsody && state.lastFeedback.ans ? annotateProsody(state.lastFeedback.ans) : null;
      fbHtml = '<div class="sp-fb-open ' + (state.lastFeedback.type === "ok" ? "is-ok" : "is-warn") + '">' +
        '<div><strong>' + esc(state.lastFeedback.text) + '</strong></div>' +
        (state.lastFeedback.ans ? '<div>' + (ap ? ap.lineHtml : esc(state.lastFeedback.ans)) + '</div>' : '') +
        (state.lastFeedback.word ? '<div class="sp-fb-actions">' +
          '<button class="sp-btn sm" type="button" data-sp-detail="' + esc(state.lastFeedback.word) + '">查看「' + esc(state.lastFeedback.word) + '」详情</button>' +
          '<button class="sp-btn sm" type="button" data-sp-yellow="' + esc(state.lastFeedback.word) + '">标黄回流</button>' +
        '</div>' : '') +
      '</div>';
    }

    return '<div class="sp-stage-col">' +
      '<div class="sp-open-stage">' +
        '<div class="sp-meta-quiet">' + esc(metaParts.join(" · ")) + '</div>' +
        '<div class="sp-skeleton-plain">' + _skHtml + '</div>' +
        '<div class="sp-cue-hero' + (String(cur.item.cue || "").length > 14 ? ' is-long' : '') + '">' + esc(cur.item.cue) + '</div>' +
        '<div class="sp-cue-sub" id="spMicHint">' + esc(cur.item.hint) + '</div>' + renderAsrPanelHtml(state.asrResult, state.asrLoading) +
        (state.showKbInput ? '<div class="sp-kb-open"><input class="sp-input" id="spDrillInput" type="text" placeholder="输入完整英文句并回车…" autocomplete="off"><button class="sp-btn" type="button" data-sp-act="submitDrill">校验</button></div>' : '') +
        fbHtml +
      '</div>' +
      '<div class="sp-dock-bar">' +
        (function () {
          var _dSpec = getPatternAudioSpec(cur.pattern || pat, cur.item);
          var _nRate = state.shadowRate === 0.75 ? 0.85 : (state.shadowRate === 0.85 ? 1.0 : (state.shadowRate === 1.0 ? 1.15 : 0.75));
          var _rateTxt = (state.shadowRate === 1 ? '1.0' : state.shadowRate) + '×';
          var _icoPlay = state.isSpeaking
            ? '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>'
            : '<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
          var _icoLoop = '<svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
          var _icoRetry = '<svg viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>';
          var _icoPass = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';
          return '<div class="sp-dock-left">' +
            '<button class="sp-ctl-btn" type="button" data-sp-rate="' + _nRate + '" data-tip="倍速" data-kbd="- / =" style="font-family:var(--font-mono,ui-monospace,monospace);">' + _rateTxt + '</button>' +
            '<button class="sp-ctl-btn' + (state.drillLoop ? " is-on" : "") + '" type="button" data-sp-act="drillLoop" data-tip="单句循环" data-kbd="L" aria-label="单句循环">' + _icoLoop + '</button>' +
          '</div>' +
          '<div class="sp-dock-center">' +
            '<button class="sp-ctl-btn is-play' + (state.isSpeaking ? ' is-playing' : '') + '" type="button" data-sp-act="playAns" data-tip="' + (_dSpec ? '播原声 / 停止' : '播放 / 停止') + '" data-kbd="Space" aria-label="播放">' +
              _icoPlay +
              (_dSpec ? '<span class="sp-ctl-dot"></span>' : '') +
            '</button>' +
            '<button class="sp-ctl-btn is-mic' + (state.vadActive ? ' is-rec' : '') + '" type="button" data-sp-act="startMic" data-tip="' + (state.vadActive ? '停止录音并评分' : '点击开口录音评分') + '" data-kbd="M" aria-label="开口录音评分">' +
              (state.vadActive
                ? '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/></svg>'
                : '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>') +
            '</button>' +
          '</div>' +
          '<div class="sp-dock-right">' +
            '<button class="sp-ctl-btn is-warn" type="button" data-sp-act="selfFail" data-tip="卡壳重来" data-kbd="1" aria-label="卡壳重来">' + _icoRetry + '</button>' +
            '<button class="sp-ctl-btn is-ok" type="button" data-sp-act="selfPass" data-tip="流畅下一题" data-kbd="2" aria-label="流畅下一题">' + _icoPass + '</button>' +
          '</div>';
        })() +
      '</div>' +
    '</div>';
  }

  function renderShadowStage(pat) {
    var p = state.showProsody ? annotateProsody(pat.shadowPlain) : null;
    var nextRate = state.shadowRate === 0.85 ? 1.0 : (state.shadowRate === 1.0 ? 1.15 : 0.85);
    var echoHint = state.echoPhase === "playing" ? "专注听语调与弱读…" : (state.echoPhase === "pause" ? "停顿 1.5s · 脑内回放…" : (state.echoPhase === "ready" ? "大声跟读一遍" : (p ? "弱读 " + p.stats.weak + " · 连读 " + p.stats.link + " · 失爆 " + p.stats.elide : "纯文本跟读")));
    return '<div class="sp-stage-col">' +
      '<div class="sp-open-stage">' +
        '<div class="sp-meta-quiet">' + esc(echoHint) + '</div>' +
        '<div class="sp-prosody-hero">' + (p ? p.lineHtml : esc(pat.shadowPlain)) + '</div>' +
        (p ? '<div class="sp-prosody-ipa">' + esc(p.ipaLine) + '</div>' : '') + renderAsrPanelHtml(state.asrResult, state.asrLoading) +
      '</div>' +
      '<div class="sp-dock-bar">' +
        (function () {
          var _sSpec = getPatternAudioSpec(pat, null);
          var _sRateTxt = (state.shadowRate === 1 ? '1.0' : state.shadowRate) + '×';
          var _icoPlay = state.isSpeaking
            ? '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1.5"/></svg>'
            : '<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
          var _icoLoop = '<svg viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>';
          var _icoPause = '<span style="font-family:var(--font-mono,ui-monospace,monospace);font-size:11.5px;">1.5s</span>';
          var _icoNext = '<svg viewBox="0 0 24 24"><polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/></svg>';
          return '<div class="sp-dock-left">' +
            '<button class="sp-ctl-btn" type="button" data-sp-rate="' + nextRate + '" data-tip="倍速" data-kbd="- / =" style="font-family:var(--font-mono,ui-monospace,monospace);">' + _sRateTxt + '</button>' +
            '<button class="sp-ctl-btn' + (state.shadowLoop ? " is-on" : "") + '" type="button" data-sp-act="shadowLoop" data-tip="循环连播" data-kbd="L" aria-label="循环连播">' + _icoLoop + '</button>' +
            '<button class="sp-ctl-btn' + (state.echoPause ? " is-on" : "") + '" type="button" data-sp-act="toggleEchoPause" data-tip="跟读停顿 1.5s" aria-label="跟读停顿">' + _icoPause + '</button>' +
          '</div>' +
          '<div class="sp-dock-center"><button class="sp-ctl-btn is-play' + (state.isSpeaking ? ' is-playing' : '') + '" type="button" data-sp-act="shadowPlay" data-tip="' + (_sSpec ? '播原声 / 停止' : '播放 / 停止') + '" data-kbd="Space" aria-label="播放">' +
            _icoPlay +
            (_sSpec ? '<span class="sp-ctl-dot"></span>' : '') +
          '</button>' +
            '<button class="sp-ctl-btn is-mic' + (state.vadActive ? ' is-rec' : '') + '" type="button" data-sp-act="startMic" data-tip="' + (state.vadActive ? '停止录音并评分' : '点击开口录音评分') + '" data-kbd="M" aria-label="开口录音评分">' +
              (state.vadActive
                ? '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/></svg>'
                : '<svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>') +
            '</button>' +
          '</div>' +
          '<div class="sp-dock-right"><button class="sp-ctl-btn" type="button" data-sp-act="nextPattern" data-tip="下一主题" data-kbd="↓" aria-label="下一主题">' + _icoNext + '</button></div>';
        })() +
      '</div>' +
    '</div>';
  }

  function renderOutputStage(pat) {
    var revHtml = "";
    if (state.outputLoading) {
      revHtml = '<div class="sp-fb-open">正在点评…</div>';
    } else if (state.outputReview) {
      var mp = state.showProsody ? annotateProsody(state.outputReview.modelAns) : null;
      revHtml = '<div class="sp-fb-open ' + (state.outputReview.mode === "ai" ? "is-ok" : "") + '">' +
        '<div><strong>' + esc(state.outputReview.title) + '</strong></div>' +
        '<div style="white-space:pre-wrap;">' + esc(state.outputReview.body) + '</div>' +
        '<div>' + (mp ? mp.lineHtml + '<div style="font-size:13px;color:var(--ui-dim);font-family:ui-monospace,monospace;margin-top:4px;">' + esc(mp.ipaLine) + '</div>' : esc(state.outputReview.modelAns)) + '</div>' +
      '</div>';
    }
    return '<div class="sp-stage-col">' +
      '<div class="sp-open-stage">' +
        '<div class="sp-skeleton-plain">' + esc(pat.chunk) + '</div>' +
        '<div class="sp-scenario-hero">' + esc(pat.scenario) + '</div>' +
        '<textarea class="sp-ta-open" id="spOutputTa" placeholder="用本主题句型说或写一句完整英文…">' + esc(state.outputDraft) + '</textarea>' +
        revHtml +
      '</div>' +
      '<div class="sp-dock-bar">' +
        '<div class="sp-dock-left"><button class="sp-btn" type="button" data-sp-act="playModel" data-tip="听范句" data-kbd="R / Space">' + (state.isSpeaking ? '停止播放' : '听范句') + '</button></div>' +
        '<div class="sp-dock-center"><button class="sp-btn primary" type="button" data-sp-act="runReview" data-tip="提交精评" data-kbd="Ctrl+Enter">' + (state.outputLoading ? "点评中…" : "提交精评") + '</button></div>' +
        '<div class="sp-dock-right"><button class="sp-btn" type="button" data-sp-act="nextPattern" data-tip="下一主题" data-kbd="↓">下一主题 →</button></div>' +
      '</div>' +
    '</div>';
  }

  function renderStage() {
    if (!state.open) return;
    syncCtrlBar();
    var stage = document.getElementById("studyStage");
    if (!stage) return;
    var srs = loadSrs();
    var pat = PATTERNS[state.patternIdx];
    var mainHtml = state.subMode === "drill" ? renderDrillStage(pat)
      : (state.subMode === "shadow" ? renderShadowStage(pat) : renderOutputStage(pat));
    stage.innerHTML = '<div class="sp-split' + (state.showNav ? "" : " is-nav-collapsed") + '">' +
      renderFolderTree(srs) +
      '<div class="sp-right">' +
        renderPracticeHeader(pat, state.subMode === "drill") +
        '<div class="sp-work">' + mainHtml + renderToolsDrawer(pat) + '</div>' +
      '</div>' +
    '</div>' + renderModal();
  }

  /* -------------------- Event Binding -------------------- */
  function bindEventsOnce() {
    if (window.__ldFsiBound) return;
    window.__ldFsiBound = true;

    var subSel = document.getElementById("speakSubModeSel");
    if (subSel) {
      subSel.addEventListener("change", function () {
        stopTimersAndMic();
        state.subMode = subSel.value || "drill";
        if (state.subMode === "drill" && !state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
        renderStage();
      });
    }
    var subTabs = document.getElementById("speakSubTabs");
    if (subTabs) {
      subTabs.addEventListener("click", function (e) {
        var b = e.target.closest("[data-spmode]");
        if (!b) return;
        stopTimersAndMic();
        state.subMode = b.getAttribute("data-spmode");
        if (state.subMode === "drill" && !state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
        renderStage();
      });
    }

    var stage = document.getElementById("studyStage");
    if (stage) {
      stage.addEventListener("change", function (e) {
        var sel = e.target && e.target.closest ? e.target.closest("[data-sp-mode-sel]") : null;
        if (!sel) return;
        stopTimersAndMic();
        state.subMode = sel.value || "drill";
        if (state.subMode === "drill" && !state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
        renderStage();
      });
            stage.addEventListener("input", function (e) {
        if (e.target && e.target.id === "spImpRaw" && state.modal && state.modal.type === "import") {
          state.modal.rawText = e.target.value;
          var cntEl = document.getElementById("spImpCount");
          if (cntEl) {
            var c = parseMultiFormatPatterns(e.target.value).length;
            cntEl.textContent = c ? ("已自动识别 " + c + " 条") : "粘贴后自动识别条数";
          }
        }
        if (e.target && e.target.id === "spImpListenSearch" && state.modal && state.modal.type === "import") {
          state.modal.listenQuery = e.target.value;
          renderStage();
          var inp = document.getElementById("spImpListenSearch");
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        }
      });
      function _handleImportFiles(fileList) {
        if (!state.modal || state.modal.type !== "import" || !fileList || !fileList.length) return;
        var arr = Array.from(fileList);
        var tasks = [];
        for (var i = 0; i < arr.length; i++) {
          (function (f) {
            var nm = String(f.name || "").toLowerCase();
            if (/\.(srt|vtt|lrc)$/.test(nm)) {
              tasks.push(f.text().then(function (txt) {
                var parsed = parseSubtitleFile(txt);
                if (parsed.length) state.modal.subItems = parsed;
              }));
            } else if (/\.(mp3|wav|m4a|ogg|aac|flac|mp4|webm|mov)$/.test(nm) || /^audio\/|^video\//.test(f.type || "")) {
              state.modal.audioFile = f;
              if (!state.modal.newTheme) state.modal.newTheme = f.name.replace(/\.[^.]+$/, "").trim();
            }
          })(arr[i]);
        }
        Promise.all(tasks).then(function () { renderStage(); });
      }
      stage.addEventListener("click", function (e) {
        var pickModeBtn = e.target && e.target.closest ? e.target.closest("[data-sp-pick-mode]") : null;
        if (pickModeBtn) {
          stopTimersAndMic();
          state.subMode = pickModeBtn.getAttribute("data-sp-pick-mode") || "drill";
          state.modeMenuOpen = false;
          if (state.subMode === "drill" && !state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
          renderStage();
          return;
        }
        if (state.modeMenuOpen && !(e.target && e.target.closest && e.target.closest(".sp-mode-wrap"))) {
          state.modeMenuOpen = false;
          renderStage();
        }
        var drop = e.target.closest && e.target.closest("#spImpAudioDrop");
        if (drop && e.target.id !== "spImpAudioFiles") {
          var inp = document.getElementById("spImpAudioFiles");
          if (inp) inp.click();
        }
      });
      stage.addEventListener("dragover", function (e) {
        var drop = e.target.closest && e.target.closest("#spImpAudioDrop");
        if (drop) { e.preventDefault(); drop.classList.add("is-over"); }
      });
      stage.addEventListener("dragleave", function (e) {
        var drop = e.target.closest && e.target.closest("#spImpAudioDrop");
        if (drop) drop.classList.remove("is-over");
      });
      stage.addEventListener("drop", function (e) {
        var drop = e.target.closest && e.target.closest("#spImpAudioDrop");
        if (drop) {
          e.preventDefault();
          drop.classList.remove("is-over");
          if (e.dataTransfer && e.dataTransfer.files) _handleImportFiles(e.dataTransfer.files);
        }
      });
      stage.addEventListener("change", function (e) {
        if (e.target && e.target.id === "spImpAudioFiles" && e.target.files) {
          _handleImportFiles(e.target.files);
          return;
        }
        if (e.target && e.target.id === "spQuickAudioFile" && e.target.files && e.target.files[0]) {
          bindLocalAudioToCurrentPattern(e.target.files[0]);
          e.target.value = "";
          return;
        }
      });
      stage.addEventListener("change", function (e) {
        if (e.target && e.target.id === "spImpListenSel" && state.modal && state.modal.type === "import") {
          state.modal.listenId = e.target.value;
          state.modal.listenChecked = {};
          renderStage();
        }
      });
stage.addEventListener("click", function (e) {
        if (!state.open) return;

        if (e.target.closest("[data-sp-modal-close]") || e.target.getAttribute("data-sp-modal-mask") === "1") {
          state.modal = null; renderStage(); return;
        }
        var cPick = e.target.closest("[data-sp-pick-color]");
        if (cPick && state.modal) {
          var inpTmp = document.getElementById("spModalThemeName");
          if (inpTmp) state.modal.value = inpTmp.value;
          state.modal.color = cPick.getAttribute("data-sp-pick-color");
          renderStage(); return;
        }
        var impTabBtn = e.target.closest("[data-sp-imp-tab]");
        if (impTabBtn && state.modal && state.modal.type === "import") {
          var nextTab = impTabBtn.getAttribute("data-sp-imp-tab");
          var rawEl = document.getElementById("spImpRaw");
          if (rawEl) state.modal.rawText = rawEl.value;
          state.modal.tab = nextTab;
          if (nextTab === "listen" && !state.modal.listenMaterials.length && !state.modal.listenLoading) {
            state.modal.listenLoading = true;
            renderStage();
            var sb = window.__LD_SENT_BRIDGE__;
            if (sb && typeof sb.getListeningMaterials === "function") {
              sb.getListeningMaterials().then(function (mats) {
                if (!state.modal || state.modal.type !== "import") return;
                state.modal.listenLoading = false;
                state.modal.listenMaterials = Array.isArray(mats) ? mats : [];
                state.modal.listenId = state.modal.listenMaterials[0] ? state.modal.listenMaterials[0].id : "";
                state.modal.listenChecked = {};
                renderStage();
              });
            } else {
              state.modal.listenLoading = false;
              renderStage();
            }
            return;
          }
          renderStage();
          return;
        }
        var impCleanBtn = e.target.closest("[data-sp-imp-clean]");
        if (impCleanBtn && state.modal && state.modal.type === "import") {
          var rawEl2 = document.getElementById("spImpRaw");
          var rawVal = rawEl2 ? rawEl2.value.trim() : "";
          if (!rawVal) { state.modal.errMsg = "请先粘贴要清洗的内容"; renderStage(); return; }
          state.modal.rawText = rawVal;
          state.modal.cleaning = true;
          state.modal.errMsg = "";
          renderStage();
          aiCleanSpeakingRaw(rawVal).then(function (cleaned) {
            if (!state.modal || state.modal.type !== "import") return;
            state.modal.cleaning = false;
            state.modal.rawText = cleaned;
            state.modal.errMsg = "";
            renderStage();
          }).catch(function (err) {
            if (!state.modal || state.modal.type !== "import") return;
            state.modal.cleaning = false;
            state.modal.errMsg = String(err && err.message || err || "AI 清洗失败");
            renderStage();
          });
          return;
        }
        var lsBulk = e.target.closest("[data-sp-ls-bulk]");
        if (lsBulk && state.modal && state.modal.type === "import") {
          var actB = lsBulk.getAttribute("data-sp-ls-bulk");
          var curM = (state.modal.listenMaterials || []).find(function (x) { return x.id === state.modal.listenId; });
          if (curM) {
            state.modal.listenChecked = state.modal.listenChecked || {};
            for (var bi = 0; bi < curM.segments.length; bi++) {
              state.modal.listenChecked[bi] = (actB === "all");
            }
            renderStage();
          }
          return;
        }
        var lsChk = e.target.closest("[data-sp-ls-chk]");
        if (lsChk && state.modal && state.modal.type === "import") {
          var sIdx = Number(lsChk.getAttribute("data-sp-ls-chk"));
          state.modal.listenChecked = state.modal.listenChecked || {};
          state.modal.listenChecked[sIdx] = !!lsChk.checked;
          renderStage();
          return;
        }
        var saveBtn = e.target.closest("[data-sp-modal-save]");
        if (saveBtn && state.modal) {
          var kind = saveBtn.getAttribute("data-sp-modal-save");
          var store = loadCustomStore();
          if (kind === "importBatch" || kind === "importListen") {
            var selTheme = document.getElementById("spImpThemeSel") ? document.getElementById("spImpThemeSel").value : "";
            var newThemeInput = (document.getElementById("spImpNewTheme") ? document.getElementById("spImpNewTheme").value : "").trim();
            var itemsToImport = [];
            var fallbackTheme = "自定义导入";
            if (kind === "importBatch") {
              var rawEl3 = document.getElementById("spImpRaw");
              var pastedItems = parseMultiFormatPatterns(rawEl3 ? rawEl3.value : "");
              var subItems2 = Array.isArray(state.modal.subItems) ? state.modal.subItems : [];
              var audioFile2 = state.modal.audioFile || null;
              var savedClipId = "";
              if (audioFile2) {
                savedClipId = "sp_imp_" + Date.now() + "_" + Math.floor(Math.random() * 999);
                spSaveAudioClip(savedClipId, audioFile2, audioFile2.name);
                fallbackTheme = audioFile2.name.replace(/\.[^.]+$/, "").trim() || "原声导入";
              }
              if (subItems2.length) {
                itemsToImport = subItems2.map(function (sb) {
                  return {
                    en: sb.en, zh: sb.zh, chunk: "",
                    audioSource: savedClipId ? "local" : "",
                    audioId: savedClipId,
                    audioStart: sb.start || 0,
                    audioEnd: sb.end || 0,
                    audioName: audioFile2 ? audioFile2.name : ""
                  };
                });
              } else if (pastedItems.length) {
                itemsToImport = pastedItems.map(function (pi) {
                  return Object.assign({}, pi, savedClipId ? { audioSource: "local", audioId: savedClipId, audioStart: 0, audioEnd: 0, audioName: audioFile2.name } : {});
                });
              } else if (savedClipId) {
                var cleanNm = audioFile2.name.replace(/\.[^.]+$/, "").trim() || "原声片段";
                itemsToImport = [{ en: cleanNm, zh: "原声跟读 · " + cleanNm, chunk: cleanNm, audioSource: "local", audioId: savedClipId, audioStart: 0, audioEnd: 0, audioName: audioFile2.name }];
              }
              if (!itemsToImport.length) { state.modal.errMsg = "请拖入原声音频/字幕，或粘贴至少 1 句英文台词"; renderStage(); return; }
            } else {
              var curM2 = (state.modal.listenMaterials || []).find(function (x) { return x.id === state.modal.listenId; });
              if (!curM2) return;
              fallbackTheme = "精听 · " + curM2.title;
              var cm = state.modal.listenChecked || {};
              for (var li2 = 0; li2 < curM2.segments.length; li2++) {
                if (cm[li2] !== false) {
                  var sg2 = curM2.segments[li2];
                  itemsToImport.push({
                    en: sg2.en, zh: sg2.zh, chunk: "",
                    audioSource: "listen",
                    audioId: curM2.id,
                    audioStart: sg2.start || 0,
                    audioEnd: sg2.end || 0,
                    audioName: curM2.title
                  });
                }
              }
              if (!itemsToImport.length) return;
            }
            var finalTheme = newThemeInput || (selTheme && selTheme !== "__NEW__" ? selTheme : fallbackTheme);
            if (!store.themes.some(function (x) { return x.name === finalTheme; })) {
              store.themes.push({ name: finalTheme, color: THEME_COLORS[store.themes.length % THEME_COLORS.length], builtin: false });
            }
            var firstId = null;
            for (var ii = 0; ii < itemsToImport.length; ii++) {
              var patObj = buildPatternFromImportedItem(itemsToImport[ii], finalTheme, ii);
              if (!firstId) firstId = patObj.id;
              store.customPatterns.push(patObj);
            }
            saveCustomStore(store);
            syncPatternsFromStore();
            state.expandedThemes[finalTheme] = true;
            state.modal = null;
            if (firstId) {
              var foundIdx = PATTERNS.findIndex(function (p) { return p.id === firstId; });
              if (foundIdx !== -1) state.patIdx = foundIdx;
            }
            renderStage();
            return;
          }
          if (kind === "theme") {
            var tName = (document.getElementById("spModalThemeName") ? document.getElementById("spModalThemeName").value : "").trim();
            if (!tName) return;
            var tColor = state.modal.color || THEME_COLORS[0];
            if (state.modal.type === "addTheme") {
              if (!store.themes.some(function (x) { return x.name === tName; })) {
                store.themes.push({ name: tName, color: tColor, builtin: false });
              }
              state.expandedThemes[tName] = true;
            } else if (state.modal.type === "renameTheme") {
              var oldName = state.modal.origName;
              for (var ti = 0; ti < store.themes.length; ti++) {
                if (store.themes[ti].name === oldName) {
                  store.themes[ti].name = tName;
                  store.themes[ti].color = tColor;
                }
              }
              Object.keys(store.renamedMap).forEach(function (bk) {
                if (store.renamedMap[bk] === oldName) store.renamedMap[bk] = tName;
              });
              for (var bi = 0; bi < BUILTIN_PATTERNS.length; bi++) {
                if (BUILTIN_PATTERNS[bi].theme === oldName) store.renamedMap[oldName] = tName;
              }
              for (var ci = 0; ci < store.customPatterns.length; ci++) {
                if (store.customPatterns[ci].theme === oldName) store.customPatterns[ci].theme = tName;
              }
              if (state.expandedThemes[oldName]) { delete state.expandedThemes[oldName]; state.expandedThemes[tName] = true; }
            }
            saveCustomStore(store);
            syncPatternsFromStore();
            state.modal = null; renderStage(); return;
          }
          if (kind === "pattern") {
            var pTheme = document.getElementById("spModalPatTheme") ? document.getElementById("spModalPatTheme").value : "日常社交";
            var pZh = (document.getElementById("spModalPatZh") ? document.getElementById("spModalPatZh").value : "").trim();
            var pChunk = (document.getElementById("spModalPatChunk") ? document.getElementById("spModalPatChunk").value : "").trim();
            var pShadow = (document.getElementById("spModalPatShadow") ? document.getElementById("spModalPatShadow").value : "").trim();
            var pDrillsRaw = (document.getElementById("spModalPatDrills") ? document.getElementById("spModalPatDrills").value : "").trim();
            var pScen = (document.getElementById("spModalPatScen") ? document.getElementById("spModalPatScen").value : "").trim();
            if (!pZh || !pChunk) return;
            if (!pShadow) pShadow = pChunk.replace(/\.\.\./g, "this right now").trim();
            var parsedDrills = [];
            if (pDrillsRaw) {
              pDrillsRaw.split(/\r?\n/).forEach(function (ln) {
                var parts = ln.split("|").map(function (s) { return s.trim(); });
                if (parts[0]) {
                  var ans = parts[2] || pShadow;
                  var hint = parts[1] || parts[0];
                  var keys = hint.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 3);
                  parsedDrills.push({ cue: parts[0], hint: hint, keys: keys, ans: ans });
                }
              });
            }
            if (!parsedDrills.length) {
              parsedDrills.push({ cue: pZh, hint: pShadow, keys: pShadow.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 3), ans: pShadow });
            }
            var skel = pChunk.toLowerCase().replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(function (w) { return w.length > 1; }).slice(0, 4);
            var obj = {
              id: state.modal.patternId || ("p_custom_" + Date.now()),
              theme: pTheme,
              chunk: pChunk,
              prefix: pChunk.replace(/\.\.\..*$/, "").trim(),
              suffix: /\?$/.test(pShadow) ? "?" : ".",
              slotType: "vp_base",
              zh: pZh,
              tag: pTheme,
              skeleton: skel.length ? skel : ["i"],
              shadowPlain: pShadow,
              drills: parsedDrills,
              scenario: pScen || ("请结合「" + pZh + "」场景，用句型「" + pChunk + "」完整表达你的意思。"),
              modelAns: pShadow,
              _custom: true
            };
            if (state.modal.type === "editPattern") {
              for (var pi = 0; pi < store.customPatterns.length; pi++) {
                if (store.customPatterns[pi].id === obj.id) { store.customPatterns[pi] = obj; break; }
              }
            } else {
              store.customPatterns.push(obj);
            }
            saveCustomStore(store);
            syncPatternsFromStore();
            state.expandedThemes[pTheme] = true;
            for (var fi = 0; fi < PATTERNS.length; fi++) {
              if (PATTERNS[fi].id === obj.id) { state.patternIdx = fi; break; }
            }
            buildDrillQueue(PATTERNS[state.patternIdx]);
            state.modal = null; renderStage(); return;
          }
        }
        if (e.target.closest("[data-sp-modal-confirm-del]") && state.modal) {
          var storeDel = loadCustomStore();
          if (state.modal.type === "deleteTheme") {
            var dn = state.modal.name;
            storeDel.themes = storeDel.themes.filter(function (t) { return t.name !== dn; });
            storeDel.customPatterns = storeDel.customPatterns.filter(function (p) { return p.theme !== dn; });
          } else if (state.modal.type === "deletePattern") {
            var did = state.modal.patternId;
            storeDel.customPatterns = storeDel.customPatterns.filter(function (p) { return p.id !== did; });
          }
          saveCustomStore(storeDel);
          syncPatternsFromStore();
          buildDrillQueue(PATTERNS[state.patternIdx]);
          state.modal = null; renderStage(); return;
        }

        var addPatBtn = e.target.closest("[data-sp-add-pat]");
        if (addPatBtn) {
          e.stopPropagation();
          state.modal = { type: "addPattern", theme: addPatBtn.getAttribute("data-sp-add-pat") };
          renderStage();
          setTimeout(function () { var el = document.getElementById("spModalPatZh"); if (el) el.focus(); }, 20);
          return;
        }
        var renThemeBtn = e.target.closest("[data-sp-ren-theme]");
        if (renThemeBtn) {
          e.stopPropagation();
          var rn = renThemeBtn.getAttribute("data-sp-ren-theme");
          var stR = loadCustomStore();
          var tFound = stR.themes.filter(function (t) { return t.name === rn; })[0];
          state.modal = { type: "renameTheme", origName: rn, value: rn, color: tFound ? tFound.color : THEME_COLORS[0] };
          renderStage();
          setTimeout(function () { var el = document.getElementById("spModalThemeName"); if (el) { el.focus(); el.select(); } }, 20);
          return;
        }
        var delThemeBtn = e.target.closest("[data-sp-del-theme]");
        if (delThemeBtn) {
          e.stopPropagation();
          state.modal = { type: "deleteTheme", name: delThemeBtn.getAttribute("data-sp-del-theme") };
          renderStage(); return;
        }
        var editPatBtn = e.target.closest("[data-sp-edit-pat]");
        if (editPatBtn) {
          e.stopPropagation();
          var eid = editPatBtn.getAttribute("data-sp-edit-pat");
          var pObj = PATTERNS.filter(function (x) { return x.id === eid; })[0];
          if (pObj) {
            var dTxt = (pObj.drills || []).map(function (d) { return d.cue + " | " + d.hint + " | " + d.ans; }).join("\n");
            state.modal = { type: "editPattern", patternId: eid, theme: pObj.theme, zh: pObj.zh, chunk: pObj.chunk, shadowPlain: pObj.shadowPlain, drillsText: dTxt, scenario: pObj.scenario };
            renderStage();
          }
          return;
        }
        var delPatBtn = e.target.closest("[data-sp-del-pat]");
        if (delPatBtn) {
          e.stopPropagation();
          var dpid = delPatBtn.getAttribute("data-sp-del-pat");
          var dpObj = PATTERNS.filter(function (x) { return x.id === dpid; })[0];
          state.modal = { type: "deletePattern", patternId: dpid, name: dpObj ? dpObj.zh : dpid };
          renderStage(); return;
        }

        var qvBtn = e.target.closest("[data-sp-qv]");
        if (qvBtn) {
          var qv = qvBtn.getAttribute("data-sp-qv");
          state.quickView = qv;
          var srsNow = loadSrs();
          var nowTs = Date.now();
          if (qv === "due") {
            for (var di = 0; di < PATTERNS.length; di++) {
              var dr = srsNow.items[PATTERNS[di].id];
              if (dr && dr.nextDue && dr.nextDue <= nowTs) {
                stopTimersAndMic(); state.patternIdx = di; state.expandedThemes[PATTERNS[di].theme] = true;
                buildDrillQueue(PATTERNS[di]); break;
              }
            }
          } else if (qv === "recent") {
            var bestIdx = -1, bestTs = 0;
            for (var ri = 0; ri < PATTERNS.length; ri++) {
              var rr = srsNow.items[PATTERNS[ri].id];
              if (rr && rr.lastTs && rr.lastTs > bestTs) { bestTs = rr.lastTs; bestIdx = ri; }
            }
            if (bestIdx >= 0) {
              stopTimersAndMic(); state.patternIdx = bestIdx; state.expandedThemes[PATTERNS[bestIdx].theme] = true;
              buildDrillQueue(PATTERNS[bestIdx]);
            }
          }
          renderStage();
          return;
        }

        var folderBtn = e.target.closest("[data-sp-folder]");
        if (folderBtn) {
          var fname = folderBtn.getAttribute("data-sp-folder");
          state.expandedThemes[fname] = !state.expandedThemes[fname];
          renderStage();
          return;
        }

        var pickBtn = e.target.closest("[data-sp-pick]");
        if (pickBtn) {
          stopTimersAndMic();
          state.patternIdx = parseInt(pickBtn.getAttribute("data-sp-pick"), 10) || 0;
          var chosenTheme = PATTERNS[state.patternIdx].theme;
          if (chosenTheme) state.expandedThemes[chosenTheme] = true;
          state.outputDraft = ""; state.outputReview = null;
          buildDrillQueue(PATTERNS[state.patternIdx]);
          renderStage();
          return;
        }

        var rateBtn = e.target.closest("[data-sp-rate]");
        if (rateBtn) { state.shadowRate = parseFloat(rateBtn.getAttribute("data-sp-rate")) || 1.0; renderStage(); return; }
        var detBtn = e.target.closest("[data-sp-detail]");
        if (detBtn) { var br = getBridge(); if (br && br.openDetailForWord) br.openDetailForWord(detBtn.getAttribute("data-sp-detail")); return; }
        var yBtn = e.target.closest("[data-sp-yellow]");
        if (yBtn) { var w = yBtn.getAttribute("data-sp-yellow"); markYellowWord(w); yBtn.textContent = "已标黄"; yBtn.disabled = true; return; }

        var actBtn = e.target.closest("[data-sp-act]");
        if (!actBtn) return;
        var act = actBtn.getAttribute("data-sp-act");
        var pat = PATTERNS[state.patternIdx];

        if (act === "toggleNav") { state.showNav = !state.showNav; renderStage(); }
        else if (act === "openImport") {
          state.modal = { type: "import", tab: "batch", rawText: "", newTheme: "", theme: "", listenMaterials: [], listenLoading: false, listenChecked: {}, listenQuery: "" };
          renderStage();
        }
        else if (act === "addTheme") {
          var stA = loadCustomStore();
          state.modal = { type: "addTheme", value: "", color: THEME_COLORS[stA.themes.length % THEME_COLORS.length] };
          renderStage();
          setTimeout(function () { var el = document.getElementById("spModalThemeName"); if (el) el.focus(); }, 20);
        }
        else if (act === "toggleDrawer") { state.showToolsDrawer = !state.showToolsDrawer; renderStage(); }
        else if (act === "toggleModeMenu") { state.modeMenuOpen = !state.modeMenuOpen; renderStage(); }
        else if (act === "toggleKb") { state.showKbInput = !state.showKbInput; renderStage(); }
        else if (act === "echoPlay") {
          stopTimersAndMic(); state.echoPhase = "playing"; renderStage();
          speakText(pat.shadowPlain, 0.95, function () {
            state.echoPhase = "pause"; renderStage();
            state.echoTimer = setTimeout(function () { state.echoPhase = "ready"; playBeep(660, 75); renderStage(); }, 1500);
          });
        }
        else if (act === "startMic") { startMicAndTimer(); }
        else if (act === "selfPass") { completeCurrentDrill(true, state.timerStartMs ? (performance.now() - state.timerStartMs) : 1100); }
        else if (act === "selfFail") { completeCurrentDrill(false, 0, "卡壳 · 原地再试一次"); }
        else if (act === "playAns") {
          if (state.isSpeaking) { stopSpeaking(); renderStage(); }
          else {
            var playDrillOnce = function () {
              var cur = state.drillQueue[state.drillPos];
              if (!cur || !state.open || state.subMode !== "drill") return;
              var dSpec = getPatternAudioSpec(cur.pattern || PATTERNS[state.patternIdx], cur.item);
              playAudioForItem(dSpec, cur.item.ans, state.shadowRate || 1.0, function () {
                if (state.drillLoop && state.open && state.subMode === "drill") {
                  state.speakLoopTimer = setTimeout(playDrillOnce, state.echoPause ? 1500 : 650);
                }
              });
            };
            playDrillOnce();
          }
        }
        else if (act === "drillLoop") { state.drillLoop = !state.drillLoop; if (!state.drillLoop && state.speakLoopTimer) { clearTimeout(state.speakLoopTimer); state.speakLoopTimer = 0; } renderStage(); }
        else if (act === "toggleEchoPause") { state.echoPause = !state.echoPause; renderStage(); }
        else if (act === "pickNativeAudio") { state.modal = null;
          var qInp = document.getElementById("spQuickAudioFile");
          if (qInp) qInp.click();
        }
        else if (act === "aiSwapChunks") { runAiSwapForCurrentPattern(); }
        else if (act === "aiDailyChunkPack") { state.modal = null; runAiGenerateDailyChunkPack(); }
        else if (act === "blockDrill") { blockCurrentDrillVariant(); }
        else if (act === "applyAiJson") { applyPastedAiJson(); }
        else if (act === "closeAiPaste") { state.showAiPasteBox = false; renderStage(); }
        else if (act === "resetAiSkeleton") { resetAiSkeletonForCurrentPattern(); }
        else if (act === "submitDrill") {
          var inp = document.getElementById("spDrillInput");
          var cur2 = state.drillQueue[state.drillPos];
          if (!inp || !cur2) return;
          var res = evaluateLocalFuzzy(inp.value, cur2.pattern, cur2.item);
          completeCurrentDrill(res.ok, state.timerStartMs ? (performance.now() - state.timerStartMs) : 1300, res.reason);
        }
        else if (act === "shadowPlay") { _triggerShadowPlay(); }
        else if (act === "shadowLoop") { state.shadowLoop = !state.shadowLoop; if (!state.shadowLoop && state.speakLoopTimer) { clearTimeout(state.speakLoopTimer); state.speakLoopTimer = 0; } renderStage(); }
        else if (act === "runReview") { runStep4Review(); }
        else if (act === "playModel") {
          if (state.isSpeaking) { stopSpeaking(); renderStage(); }
          else { playAudioForItem(getPatternAudioSpec(pat, null), pat.modelAns, state.shadowRate || 1.0); }
        }
        else if (act === "nextPattern") {
          stopTimersAndMic();
          state.patternIdx = (state.patternIdx + 1) % PATTERNS.length;
          var nextTheme = PATTERNS[state.patternIdx].theme;
          if (nextTheme) state.expandedThemes[nextTheme] = true;
          state.subMode = "drill";
          state.outputDraft = ""; state.outputReview = null;
          buildDrillQueue(PATTERNS[state.patternIdx]);
          renderStage();
        }
      });

      stage.addEventListener("input", function (e) {
        if (!state.open) return;
        if (e.target && e.target.id === "spOutputTa") state.outputDraft = e.target.value;
      });

      stage.addEventListener("keydown", function (e) {
        if (!state.open) return;
        if (e.target && e.target.id === "spDrillInput" && e.key === "Enter") {
          e.preventDefault();
          var cur = state.drillQueue[state.drillPos];
          if (!cur) return;
          var res = evaluateLocalFuzzy(e.target.value, cur.pattern, cur.item);
          completeCurrentDrill(res.ok, state.timerStartMs ? (performance.now() - state.timerStartMs) : 1300, res.reason);
        }
      });
    }
  }

  function _triggerShadowPlay() {
    if (state.isSpeaking) {
      stopSpeaking(); renderStage();
    } else {
      var playShadowOnce = function () {
        var pNow = PATTERNS[state.patternIdx];
        if (!pNow || !state.open || state.subMode !== "shadow") return;
        state.echoPhase = "playing"; renderStage();
        playAudioForItem(getPatternAudioSpec(pNow, null), pNow.shadowPlain, state.shadowRate, function () {
          if (!state.open || state.subMode !== "shadow") return;
          if (state.echoPause) {
            state.echoPhase = "pause"; renderStage();
            state.speakLoopTimer = setTimeout(function () {
              state.echoPhase = "ready"; renderStage();
              if (state.shadowLoop && state.open && state.subMode === "shadow") {
                state.speakLoopTimer = setTimeout(playShadowOnce, 900);
              }
            }, 1500);
          } else {
            state.echoPhase = "idle"; renderStage();
            if (state.shadowLoop && state.open && state.subMode === "shadow") {
              state.speakLoopTimer = setTimeout(playShadowOnce, 600);
            }
          }
        });
      };
      playShadowOnce();
    }
  }

  function _switchPatternDelta(delta) {
    stopTimersAndMic();
    state.patternIdx = (state.patternIdx + delta + PATTERNS.length) % PATTERNS.length;
    var nextTheme = PATTERNS[state.patternIdx].theme;
    if (nextTheme) state.expandedThemes[nextTheme] = true;
    state.outputDraft = ""; state.outputReview = null;
    buildDrillQueue(PATTERNS[state.patternIdx]);
    renderStage();
  }

  function handleKeydown(e) {
    if (!state.open || !e || e._spHandled) return;
    if (state.modal) {
      if (e.key === "Escape") { e._spHandled = true; e.preventDefault(); state.modal = null; renderStage(); }
      return;
    }
    var activeEl = document.activeElement;
    var isInput = !!(activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable));

    // Ctrl/Cmd + Enter in scenario textarea submits review
    if (isInput) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && activeEl.id === "spOutputTa") {
        e._spHandled = true; e.preventDefault();
        runStep4Review();
      } else if (e.key === "Escape") {
        e._spHandled = true; e.preventDefault();
        activeEl.blur();
      }
      return;
    }

    // Alt + 1/2/3 switches sub-modes (操练 / 跟读 / 情境)
    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.key === "1" || e.key === "2" || e.key === "3") {
        e._spHandled = true; e.preventDefault();
        stopTimersAndMic();
        state.subMode = e.key === "1" ? "drill" : (e.key === "2" ? "shadow" : "output");
        if (state.subMode === "drill" && !state.drillQueue.length) buildDrillQueue(PATTERNS[state.patternIdx]);
        renderStage();
      }
      return;
    }

    if (e.ctrlKey || e.metaKey) return;

    var k = e.key;
    var kl = k.toLowerCase();
    var pat = PATTERNS[state.patternIdx];

    if (k === "[") {
      e._spHandled = true; e.preventDefault();
      state.showNav = !state.showNav; renderStage();
    } else if (k === "]") {
      e._spHandled = true; e.preventDefault();
      state.showToolsDrawer = !state.showToolsDrawer; renderStage();
    } else if (k === "ArrowDown") {
      e._spHandled = true; e.preventDefault();
      _switchPatternDelta(1);
    } else if (k === "ArrowUp") {
      e._spHandled = true; e.preventDefault();
      _switchPatternDelta(-1);
    } else if (kl === "e") {
      e._spHandled = true; e.preventDefault();
      stopTimersAndMic(); state.echoPhase = "playing"; renderStage();
      speakText(pat.shadowPlain, 0.95, function () {
        state.echoPhase = "pause"; renderStage();
        state.echoTimer = setTimeout(function () { state.echoPhase = "ready"; playBeep(660, 75); renderStage(); }, 1500);
      });
    } else if (kl === "k" && state.subMode === "drill") {
      e._spHandled = true; e.preventDefault();
      state.showKbInput = !state.showKbInput; renderStage();
      if (state.showKbInput) {
        setTimeout(function () { var inp = document.getElementById("spDrillInput"); if (inp) inp.focus(); }, 20);
      }
    } else if (kl === "r") {
      e._spHandled = true; e.preventDefault();
      if (state.isSpeaking) { stopSpeaking(); renderStage(); }
      else if (state.subMode === "drill") {
        var cur = state.drillQueue[state.drillPos];
        if (cur) playAudioForItem(getPatternAudioSpec(cur.pattern || pat, cur.item), cur.item.ans, state.shadowRate || 1.0);
      } else if (state.subMode === "shadow") {
        _triggerShadowPlay();
      } else {
        playAudioForItem(getPatternAudioSpec(pat, null), pat.modelAns, state.shadowRate || 1.0);
      }
    } else if (k === " ") {
      e._spHandled = true; e.preventDefault();
      if (state.subMode === "drill") {
        if (state.isSpeaking) { stopSpeaking(); renderStage(); }
        else {
          var curSp = state.drillQueue[state.drillPos];
          if (curSp) playAudioForItem(getPatternAudioSpec(curSp.pattern || pat, curSp.item), curSp.item.ans, state.shadowRate || 1.0);
        }
      } else if (state.subMode === "shadow") {
        _triggerShadowPlay();
      } else {
        if (state.isSpeaking) { stopSpeaking(); renderStage(); }
        else playAudioForItem(getPatternAudioSpec(pat, null), pat.modelAns, state.shadowRate || 1.0);
      }
    } else if (state.subMode === "drill" && k === "1") {
      e._spHandled = true; e.preventDefault();
      completeCurrentDrill(false, 0, "卡壳 · 原地再试一次");
    } else if (state.subMode === "drill" && k === "2") {
      e._spHandled = true; e.preventDefault();
      completeCurrentDrill(true, state.timerStartMs ? (performance.now() - state.timerStartMs) : 1100);
    } else if (state.subMode === "shadow" && kl === "l") {
      e._spHandled = true; e.preventDefault();
      state.shadowLoop = !state.shadowLoop;
      if (!state.shadowLoop && state.speakLoopTimer) { clearTimeout(state.speakLoopTimer); state.speakLoopTimer = 0; }
      renderStage();
    } else if (state.subMode === "shadow" && (k === "-" || k === "_" || k === "=" || k === "+")) {
      e._spHandled = true; e.preventDefault();
      var rates = [0.85, 1.0, 1.15];
      var ci = rates.indexOf(state.shadowRate);
      if (ci === -1) ci = 1;
      var ni = (k === "-" || k === "_") ? Math.max(0, ci - 1) : Math.min(rates.length - 1, ci + 1);
      state.shadowRate = rates[ni];
      renderStage();
    }
  }

  document.addEventListener("keydown", function (e) {
    if (!state.open || e._spHandled) return;
    handleKeydown(e);
  });

  window.LD_SPEAKING = {
    assessAudioBlob: assessAudioBlob,
    renderAsrPanelHtml: renderAsrPanelHtml,
    getLastAsrResult: function () { return state.asrResult; },
    open: function () {
      syncPatternsFromStore();
      injectStyles();
      bindEventsOnce();
      var cfg = loadPracticeCfg();
      applyPracticeCfg(cfg);
      state.open = true;
    _ensureVoicesInit();
      state.showNav = cfg.showNav !== false;
      state.showToolsDrawer = false;
      var curTheme = PATTERNS[state.patternIdx].theme;
      if (curTheme) state.expandedThemes[curTheme] = true;
      buildDrillQueue(PATTERNS[state.patternIdx]);
      updateDueBadge();
      renderStage();
    },
    stop: function () { state.open = false; stopTimersAndMic(); },
    applyConfig: applyPracticeCfg,
    getStats: function () {
      var srs = loadSrs();
      return {
        avgRtSec: srs.stats.rtCount > 0 ? (srs.stats.rtSumMs / srs.stats.rtCount / 1000).toFixed(2) : "--",
        totalDrills: srs.stats.totalDrills || 0,
        dueCount: getDuePatterns(srs).length
      };
    },
    resetSrs: function () {
      try { localStorage.removeItem(SRS_KEY); } catch (_) {}
      updateDueBadge();
      if (state.open) renderStage();
    },
    practiceHookSentence: function (payload) {
      if (!payload || !payload.en) return;
      syncPatternsFromStore();
      injectStyles();
      bindEventsOnce();
      var focus = payload.focusChunk || payload.coreText || payload.en;
      var hostTip = payload.hostWord && payload.hostWord !== "整句"
        ? ("保留「" + payload.hostWord + " + 后置挂件」结构")
        : ("保留「" + (payload.relLabel || "主干+挂件") + "」语序结构");
      var skWords = String(focus).replace(/[^a-zA-Z\s]/g, " ").trim().split(/\s+/).filter(Boolean).slice(0, 4);
      var customPat = {
        id: "p_hook_custom",
        theme: "挂钩变体",
        chunk: focus,
        prefix: payload.coreText || "",
        suffix: "",
        slotType: "custom",
        zh: payload.zh || "句子挂钩同构变体练习",
        tag: "句子联动 · 同构变体",
        skeleton: skWords.length ? skWords : ["core"],
        shadowPlain: payload.en,
        drills: [
          {
            cue: "【原句复述】" + (payload.zh || payload.en),
            hint: payload.coreText ? ("先抛主干：" + payload.coreText) : focus,
            keys: skWords.slice(0, 2),
            ans: payload.en
          },
          {
            cue: "【同构变体】" + hostTip + "，换一个你自己的工作或生活场景口头造句",
            hint: (payload.why || "先立住主干，再顺着挂出修饰细节") + "（参考：" + focus + "）",
            keys: skWords.slice(0, 1),
            ans: payload.en
          }
        ]
      };
      var existIdx = -1;
      for (var i = 0; i < PATTERNS.length; i++) {
        if (PATTERNS[i].id === "p_hook_custom") { existIdx = i; break; }
      }
      if (existIdx >= 0) PATTERNS[existIdx] = customPat;
      else PATTERNS.unshift(customPat);
      state.open = true;
      state.patternIdx = existIdx >= 0 ? existIdx : 0;
      state.expandedThemes["挂钩变体"] = true;
      _ensureVoicesInit();
      buildDrillQueue(PATTERNS[state.patternIdx]);
      updateDueBadge();
      renderStage();
    },
    annotateProsody: annotateProsody,
    refreshBadge: updateDueBadge,
    handleKeydown: handleKeydown
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", updateDueBadge);
  else updateDueBadge();
})();
