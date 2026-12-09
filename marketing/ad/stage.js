// The ad's timeline. window.render(t) draws the frame at t seconds; nothing moves on its own,
// so every frame comes out the same however long the screenshot takes.
// stage.html?lang=vi|en&fmt=916|45 : Vietnamese (for vendors) or English (for visitors); 9:16 or 4:5.
(() => {
  const SH = window.SHOTS;
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (x) => 1 - Math.pow(1 - x, 3);
  const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const back = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const lerp = (a, b, x) => a + (b - a) * x;
  const box = (n, b) => SH[n].boxes[b];

  const Q = new URLSearchParams(location.search);
  const EN = Q.get("lang") === "en";
  const F45 = Q.get("fmt") === "45";
  if (F45) $("#stage").classList.add("f45");
  const H = F45 ? 1350 : 1920;
  // Where things sit in each format.
  const L = F45
    ? { S: 1.05, Y0: 376, zoomTo: [500, 1072], paper: [540, 790, 0.84], sticker: [772, 990, 0.86], qs: [[250, 470], [830, 520], [250, 1130], [520, 1240]] }
    : { S: 1.36, Y0: 548, zoomTo: [500, 1385], paper: [540, 1090, 1], sticker: [800, 1300, 1], qs: [[250, 700], [830, 760], [240, 1490], [470, 1620]] };

  // ── Words, in the ad's language
  const T = EN
    ? {
        sticker: "SCAN FOR THE MENU",
        caps: [
          { a: 0.2, b: 3.35, hook: true, vi: "Hungry in Vietnam…", vi2: "…but can't read the menu?", en: "" },
          { a: 3.55, b: 6.75, vi: "Scan the QR: the menu opens in your language", en: "" },
          { a: 6.85, b: 10.0, langs: true },
          { a: 10.1, b: 13.15, vi: "Tap to hear how to say each dish", en: "" },
          { a: 13.25, b: 16.25, vi: "Pick dishes, with prices in your own currency", en: "" },
          { a: 16.35, b: 18.8, vi: "Check your order, add requests in one tap", en: "" },
          { a: 18.9, b: 22.65, vi: "Show the stall: your order in Vietnamese, read out loud", en: "" },
          { a: 22.75, b: 25.5, vi: "Pay cash, or by VietQR with the amount filled in", en: "" },
        ],
        langs: { main: ["English", "Korean", "Chinese", "Japanese"], sub: ["English", "한국어", "中文", "日本語"], br: true },
        end: { h2: "QR menus in 4 languages", sub: "For Vietnam's street food, cafés and restaurants",
          checks: ["Order in your own language", "Hear each dish in Vietnamese", "No app to install"],
          qb: "Scan to try<br>a sample menu", qs: "Run a stall or café? Try Quán free." },
      }
    : {
        sticker: "QUÉT ĐỂ XEM THỰC ĐƠN",
        caps: [
          { a: 0.2, b: 3.35, hook: true, vi: "Khách nước ngoài vào quán…", vi2: "…mà không đọc được thực đơn?", en: "Foreign customers walk in… but can't read your menu?" },
          { a: 3.55, b: 6.75, vi: "Khách quét mã QR, thực đơn hiện ngay bằng tiếng của họ", en: "One scan, and your menu is in their language" },
          { a: 6.85, b: 10.0, langs: true },
          { a: 10.1, b: 13.15, vi: "Bấm loa để nghe tên món bằng tiếng Việt", en: "Tap to hear each dish said in Vietnamese" },
          { a: 13.25, b: 16.25, vi: "Chọn món, giá quy đổi sẵn ra tiền của khách", en: "Prices in their own currency, too" },
          { a: 16.35, b: 18.8, vi: "Khách xem lại đơn, thêm yêu cầu chỉ một chạm", en: "They check the order and add requests in one tap" },
          { a: 18.9, b: 22.65, vi: "Đưa màn hình: đơn bằng tiếng Việt, đọc to cho quán nghe", en: "Then show you the order in Vietnamese, read out loud" },
          { a: 22.75, b: 25.5, vi: "Trả bằng VietQR: đúng số tiền, vào thẳng tài khoản", en: "They pay by VietQR: the exact amount, straight to you" },
        ],
        langs: { pre: "Tiếng ", main: ["Anh", "Hàn", "Trung", "Nhật"], sub: ["English", "Korean", "Chinese", "Japanese"] },
        end: { h2: "Thực đơn QR 4 thứ tiếng", sub: "Cho quán ăn, quán cà phê và nhà hàng",
          checks: ["Miễn phí dùng thử", "Khách không cần cài app", "Đổi giá không cần in lại"],
          qb: "Quét để xem<br>thực đơn mẫu", qs: "Scan to try a sample menu" },
      };
  $("#s-txt").textContent = T.sticker;
  $("#e-h2").textContent = T.end.h2;
  $("#e-sub").textContent = T.end.sub;
  document.querySelectorAll(".e-chk").forEach((el, i) => { el.textContent = T.end.checks[i]; });
  $("#e-qb").innerHTML = T.end.qb;
  $("#e-qs").textContent = T.end.qs;
  $("#qr").innerHTML = window.QR_SVG;
  $("#sq").innerHTML = window.QR_SVG;

  // ── Screens of the real app, and how one gives way to the next
  const content = $("#content");
  const NAMES = ["en", "lang", "ko", "zh", "ja", "added1", "drinks", "added2", "yours", "yours2", "order", "pay"];
  const IMG = {};
  const dim = document.createElement("img");
  dim.src = ".work/shots/added2.png";
  content.prepend(dim);
  for (const n of NAMES) {
    const im = document.createElement("img");
    im.src = ".work/shots/" + SH[n].file;
    content.insertBefore(im, $("#tap"));
    IMG[n] = im;
  }
  const SEQ = [
    ["en", 0, "cut", 0],
    ["lang", 7.05, "fade", 0.12],
    ["ko", 7.9, "fade", 0.15],
    ["zh", 8.6, "fade", 0.25],
    ["ja", 9.3, "fade", 0.25],
    ["en", 10.0, "fade", 0.3],
    ["added1", 13.62, "fade", 0.12],
    ["drinks", 14.2, "scroll", 0.45],
    ["added2", 15.22, "fade", 0.12],
    ["yours", 16.55, "sheet", 0.5],
    ["yours2", 17.72, "fade", 0.12],
    ["order", 18.85, "pop", 0.45],
    ["pay", 22.95, "scroll", 0.5],
  ];
  function screens(t) {
    for (const n of NAMES) Object.assign(IMG[n].style, { opacity: 0, transform: "none", clipPath: "none", zIndex: 0 });
    dim.style.opacity = 0;
    let k = 0;
    SEQ.forEach((s, i) => { if (s[1] <= t) k = i; });
    const [cur, start, kind, dur] = SEQ[k];
    const p = dur ? prog(t, start, start + dur) : 1;
    const prev = k > 0 ? SEQ[k - 1][0] : null;
    const C = IMG[cur].style;
    C.zIndex = 3;
    if (p >= 1 || !prev) { C.opacity = 1; return cur; }
    const P = IMG[prev].style;
    P.zIndex = 1;
    const e = eo(p);
    if (kind === "fade") { P.opacity = 1; C.opacity = e; }
    else if (kind === "scroll") {
      // Both move together by how far the page scrolled between the two pictures (the receipt
      // to its payment box), or a short way when that isn't known; they swap in the middle.
      const d = cur === "pay" ? box("order", "read").y - box("pay", "read").y : 150;
      const e2 = eio(p), x = clamp((p - 0.3) / 0.4);
      P.opacity = 1 - x; P.transform = `translateY(${-e2 * d}px)`;
      C.opacity = x; C.transform = `translateY(${(1 - e2) * d}px)`;
    } else if (kind === "sheet") {
      // The menu dims and blurs; the sheet rises from the bottom.
      const top = box(cur, "card").y;
      P.opacity = 1;
      Object.assign(dim.style, { zIndex: 2, filter: "blur(3px) brightness(.58)", opacity: clamp(p * 2.5) });
      C.opacity = 1; C.clipPath = `inset(${top}px 0 0 0 round 28px 28px 0 0)`; C.transform = `translateY(${(1 - e) * (844 - top)}px)`;
    } else if (kind === "pop") {
      // The sheet gives way to the dimmed menu, then the receipt grows out of it.
      const r = box(cur, "card");
      P.opacity = 1 - clamp(p * 3.5);
      Object.assign(dim.style, { zIndex: 2, filter: "blur(10px) brightness(.45)", opacity: clamp(p * 3.5) });
      C.opacity = clamp((p - 0.12) * 4);
      C.clipPath = `inset(${r.y}px ${390 - r.x - r.w}px ${844 - r.y - r.h}px ${r.x}px round 22px)`;
      C.transformOrigin = `${r.x + r.w / 2}px ${r.y + r.h / 2}px`;
      C.transform = `scale(${lerp(0.9, 1, back(p))})`;
    }
    return p < 0.5 ? prev : cur;
  }

  // ── The phone's status bar takes the colour of the top of the screen
  const status = $("#status");
  function bar(name) {
    status.style.background = SH[name].bar;
    status.style.color = SH[name].dark ? "#fff" : "#111";
  }

  // ── Taps: a finger-sized circle that presses, and a ring that spreads
  const TAPS = [[6.9, "en", "lang"], [7.75, "lang", "ko"], [10.9, "en", "say"], [13.5, "en", "add"], [15.1, "drinks", "add"],
    [16.4, "added2", "bar"], [17.6, "yours", "note"], [18.7, "yours2", "go"], [20.2, "order", "read"], [22.8, "order", "pay"]];
  const tap = $("#tap"), ring = $("#ring");
  function taps(t) {
    tap.style.opacity = 0; ring.style.opacity = 0;
    for (const [Tt, n, b] of TAPS) {
      if (t < Tt - 0.4 || t > Tt + 0.6) continue;
      const r = box(n, b);
      const x = b === "say" ? r.x + 20 : r.x + r.w / 2, y = r.y + r.h / 2;
      for (const el of [tap, ring]) { el.style.left = x + "px"; el.style.top = y + "px"; }
      let o, s;
      if (t < Tt - 0.1) { const q = eo(prog(t, Tt - 0.4, Tt - 0.1)); o = q; s = lerp(1.45, 1, q); }
      else if (t < Tt) { o = 1; s = lerp(1, 0.78, prog(t, Tt - 0.1, Tt)); }
      else if (t < Tt + 0.15) { o = 1; s = lerp(0.78, 1, prog(t, Tt, Tt + 0.15)); }
      else { o = 1 - prog(t, Tt + 0.15, Tt + 0.45); s = 1; }
      tap.style.opacity = o; tap.style.transform = `scale(${s})`;
      if (t >= Tt) { const q = prog(t, Tt, Tt + 0.55); ring.style.opacity = 0.85 * (1 - q); ring.style.transform = `scale(${lerp(1, 2.9, eo(q))})`; }
    }
  }

  // ── "Now playing": what the customer hears, just under the button that says it
  const PILLS = [
    { a: 11.0, b: 12.75, n: "en", near: "say", text: "“Cơm tấm sườn bì chả”" },
    { a: 20.3, b: 22.4, n: "order", near: "read", text: "“Bàn 5. Cho tôi: một cơm tấm…”" },
  ];
  const pill = $("#pill"), eq = [...pill.querySelectorAll(".eq i")], ptxt = pill.querySelector(".txt");
  function pills(t) {
    pill.style.opacity = 0;
    for (const P of PILLS) {
      if (t < P.a || t > P.b) continue;
      const r = box(P.n, P.near);
      ptxt.textContent = P.text;
      const x = P.near === "say" ? r.x + 130 : r.x + r.w / 2;
      pill.style.left = x + "px"; pill.style.top = r.y + r.h + 12 + "px";
      const q = back(prog(t, P.a, P.a + 0.4));
      pill.style.opacity = clamp(prog(t, P.a, P.a + 0.18)) * (1 - prog(t, P.b - 0.25, P.b));
      pill.style.transform = `translateY(${(1 - q) * 14}px) scale(${lerp(0.8, 1, q)})`;
      eq.forEach((el, i) => { el.style.height = 5 + 14 * Math.abs(Math.sin(t * (6.5 + i * 1.9) + i * 1.7)) + "px"; });
    }
  }

  // ── The bank QR and account in the ad are samples: blurred in the picture itself (safe.mjs), and labelled
  const qrblur = $("#qrblur");
  function blur(t) {
    const r = box("pay", "qr");
    Object.assign(qrblur.style, { left: r.x - 10 + "px", top: r.y - 10 + "px", width: r.w + 20 + "px", height: r.h + 20 + "px" });
    qrblur.style.opacity = t >= 22.95 ? clamp(prog(t, 23.45, 23.65)) : 0;
  }

  // ── The phone: rises in, zooms in on "Say it", leaves for the ending
  const phone = $("#phone");
  const S = L.S, X0 = (1080 - 412 * S) / 2, Y0 = L.Y0;
  function camera(t) {
    const pin = eo(prog(t, 3.0, 3.95)), pout = eio(prog(t, 25.55, 26.2));
    let z = 1, ax = X0, ay = Y0;
    const zf = eio(prog(t, 10.0, 10.6)) * (1 - eio(prog(t, 12.75, 13.35)));
    if (zf > 0) {
      const r = box("en", "say");
      const lx = 11 + r.x + 95, ly = 11 + 44 + r.y + r.h / 2;  // just right of the speaker icon
      z = lerp(1, 1.42, zf);
      const tx = lerp(X0 + lx * S, L.zoomTo[0], zf), ty = lerp(Y0 + ly * S, L.zoomTo[1], zf);
      ax = tx - lx * S * z; ay = ty - ly * S * z;
    }
    const dy = (1 - pin) * (H - Y0 + 80) + pout * (H - Y0 + 120);
    phone.style.transform = `translate(${ax}px, ${ay + dy}px) scale(${S * z})`;
    phone.style.opacity = t < 3.0 ? 0 : 1 - pout * 0.6;
  }

  // ── The problem, before the phone arrives: a paper menu only in Vietnamese, and its QR sticker
  const paper = $("#paper"), QS = [...document.querySelectorAll(".q")];
  QS.forEach((q, i) => { q.style.left = L.qs[i][0] + "px"; q.style.top = L.qs[i][1] + "px"; });
  paper.style.left = L.paper[0] + "px"; paper.style.top = L.paper[1] + "px";
  const sticker = $("#sticker"), brackets = $("#brackets"), scanline = $("#scanline");
  const [SX, SY, SK] = L.sticker;
  function hook(t) {
    const pin = back(prog(t, 0.15, 0.75)), pout = eio(prog(t, 3.0, 3.6));
    paper.style.opacity = clamp(prog(t, 0.15, 0.45)) * (1 - pout);
    paper.style.transform = `translate(-50%, -50%) translateY(${-pout * 240}px) rotate(-4deg) scale(${lerp(0.86, 1, pin) * L.paper[2]})`;
    const si = back(prog(t, 1.95, 2.35));
    sticker.style.left = SX + "px"; sticker.style.top = SY + "px";
    sticker.style.opacity = clamp(prog(t, 1.95, 2.1)) * (1 - pout);
    sticker.style.transform = `translate(-50%, -50%) translateY(${-pout * 240}px) rotate(6deg) scale(${lerp(0.5, 1, si) * SK})`;
    const bi = eo(prog(t, 2.25, 2.45));
    brackets.style.left = SX + "px"; brackets.style.top = SY + "px";
    brackets.style.opacity = bi * (1 - clamp(pout * 2));
    brackets.style.transform = `translate(-50%, -50%) translateY(${-pout * 240}px) rotate(6deg) scale(${lerp(1.2, 1, bi) * SK})`;
    scanline.style.opacity = t > 2.45 && t < 3.0 ? 1 : 0;
    scanline.style.top = lerp(40, 232, eio(prog(t, 2.45, 2.95))) + "px";
    QS.forEach((q, i) => {
      const a = 0.9 + i * 0.32;
      const qi = back(prog(t, a, a + 0.4));
      q.style.opacity = clamp(prog(t, a, a + 0.2)) * (1 - pout);
      q.style.transform = `translate(-50%, -50%) translateY(${Math.sin(t * 2.3 + i * 1.4) * 9 - pout * 200}px) scale(${lerp(0.55, 1, qi) * (F45 ? 0.9 : 1)})`;
    });
  }

  // ── Captions: one big line (Vietnamese ad: with English underneath)
  const cap = $("#cap"), cvi = $("#cap .vi"), cen = $("#cap .en");
  function captions(t) {
    cap.style.opacity = 0;
    cap.classList.toggle("hook", t < 3.4);
    for (const c of T.caps) {
      if (t < c.a || t > c.b) continue;
      const inn = eo(prog(t, c.a, c.a + 0.45)), out = prog(t, c.b - 0.3, c.b);
      cap.style.opacity = inn * (1 - out);
      cap.style.transform = `translateY(${(1 - inn) * 36 - out * 16}px)`;
      cen.style.opacity = 1;
      if (c.hook) {
        cvi.innerHTML = `${c.vi}<br><b style="opacity:${clamp(prog(t, 1.25, 1.6))}">${c.vi2}</b>`;
        cen.textContent = c.en;
        cen.style.opacity = clamp(prog(t, 1.75, 2.1));
      } else if (c.langs) {
        const i = t < 7.9 ? 0 : t < 8.6 ? 1 : t < 9.3 ? 2 : 3;
        const mark = (list, br) => list.map((w, j) => (j === i ? `<b>${w}</b>` : w)).map((w, j) => (j ? (br && j === 2 ? "<br>" : " · ") : "") + w).join("");
        cvi.innerHTML = (T.langs.pre || "") + mark(T.langs.main, T.langs.br);
        cen.innerHTML = mark(T.langs.sub);
      } else { cvi.textContent = c.vi; cen.textContent = c.en; }
      cen.style.display = cen.textContent ? "" : "none";
    }
  }

  // ── The ending
  const end = $("#end"), ENDS = [...end.querySelectorAll("[data-at]")], markEl = $("#mark"), capbg = $("#capbg");
  function ending(t) {
    end.style.opacity = t < 25.5 ? 0 : 1;
    for (const el of ENDS) {
      const a = +el.dataset.at;
      const q = back(prog(t, a, a + 0.5));
      el.style.opacity = clamp(prog(t, a, a + 0.3));
      el.style.transform = `translateY(${(1 - q) * 40}px) scale(${lerp(0.95, 1, q)})`;
    }
    markEl.style.opacity = clamp(prog(t, 0, 0.3)) * (1 - prog(t, 25.3, 25.7));
    capbg.style.opacity = 1 - prog(t, 25.4, 25.9);
  }

  window.DURATION = 30;
  window.SIZE = { w: 1080, h: H };
  window.render = (t) => {
    hook(t);
    camera(t);
    bar(screens(t));
    taps(t);
    pills(t);
    blur(t);
    captions(t);
    ending(t);
  };
  window.render(0);
})();
