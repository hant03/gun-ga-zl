/* =========================================================
   GUN GÀ ZL – Landing đăng ký sớm (S001) · prototype FE v3
   Giao diện dựng theo bộ thiết kế PSD (Landing web 1920 / Landing mobile 768).
   - LAYOUT: toạ độ lấy từ PSD; JS quy đổi theo chiều rộng màn hình (--u).
   - Dữ liệu đi qua lớp Api (mock, localStorage). Ghép BE: thay thân hàm trong Api.
   ========================================================= */
(() => {
  "use strict";

  /* ------------------------------------------------------------------
   * 1. CONFIG
   * ------------------------------------------------------------------ */
  const CONFIG = {
    totalDays: 7, // Biên bản 15/12 (QĐ-09): sửa thành 7 lu
    eventStart: null,
    links: { appStore: "", googlePlay: "", apk: "", fanpage: "", tiktok: "", group: "" },
    landingUrl: "https://gungazl.vplay.vn/dangkysom",
    inviteReward: 20,
    inviteDailyMax: 5, // 17/12: mời bạn bằng LINK landing – tối đa 5 bạn hợp lệ/ngày được cộng điểm
    tasks: [
      { id: "login", name: "Đăng nhập landing hàng ngày", lim: "(1 lần/ngày)", reward: 50, scope: "daily", limit: 1, auto: true },
      { id: "share", name: "Chia sẻ lên facebook cá nhân", lim: "(1 lần/ngày)", reward: 20, scope: "daily", limit: 1, action: "share" },
      { id: "invite", name: "Mời bạn bè (Share link)", lim: "(5 lần/ngày)", reward: 20, scope: "daily", limit: 5, action: "invite" },
      { id: "fanpage", name: "Theo dõi fanpage", lim: "(1 lần duy nhất)", reward: 10, scope: "once", limit: 1, action: "link:fanpage" },
      { id: "tiktok", name: "Theo dõi tiktok", lim: "(1 lần duy nhất)", reward: 10, scope: "once", limit: 1, action: "link:tiktok" },
      { id: "group", name: "Tham gia group", lim: "(1 lần duy nhất)", reward: 10, scope: "once", limit: 1, action: "link:group" },
      { id: "prereg", name: "Đăng ký sớm", lim: "(1 lần duy nhất)", reward: 50, scope: "once", limit: 1, action: "preregister" },
    ],
    // S001: 1.500/3.500/6.000/9.000/12.000 · thiết kế ghi 100/500/1000/3000/5000 → CXN (OQ-19)
    milestones: [
      // Bảng quà 16/12: Mốc 1–2 là quà hiện vật (gửi bưu điện), mốc 3–5 quà ingame (giftcode). Ảnh item gửi sau.
      // img: ảnh quà hiển thị trên thẻ (17/12: ảnh, không dùng chữ). Hiện là ảnh minh hoạ – thay bằng ảnh item chính thức khi VH gửi.
      { need: 1500, name: "Quà 1", item: "Cốc giữ nhiệt", qty: 20, kind: "physical", img: "gift-1.svg" },
      { need: 3500, name: "Quà 2", item: "Áo bóng chày", qty: 20, kind: "physical", img: "gift-2.svg" },
      { need: 6000, name: "Quà 3", item: "Quà ingame giá trị 3", qty: 10000, kind: "code", img: "gift-3.svg" },
      { need: 9000, name: "Quà 4", item: "Quà ingame giá trị 2", qty: 5000, kind: "code", img: "gift-4.svg" },
      { need: 12000, name: "Quà 5", item: "Quà ingame giá trị nhất", qty: 10, kind: "code", img: "gift-5.svg" },
    ],
    topPrize: { rank: 1, name: "Loa JBL", qty: 1 }, // quà đua top
    jarReward: (d) => ({ name: `Quà ngày ${d}`, desc: "Giftcode dùng trong game khi game ra mắt" }), // QĐ-10: trao quà bằng giftcode
    game: { playsPerDay: 2, maxScore: 200, points: { en: 1, oke: 2 } },
    rankRefreshMinutes: 60,
    // 16/12: prototype GIẢ LẬP đăng nhập (bấm Đăng nhập → đăng nhập ngay bằng tài khoản demo).
    // Bản thật: tích hợp đăng nhập Vplay (xem tài liệu US-06 / BPMN-01).
    demoUser: "hant.vplay2026",
  };

  /* ------------------------------------------------------------------
   * 2. LAYOUT theo PSD: [x, y, w, h?] (đơn vị px thiết kế)
   * ------------------------------------------------------------------ */
  const LAYOUT = {
    web: {
      W: 1920, H: 6050, bg: "bg-web.jpg", heroBack: "hero-back-web.jpg", heroFront: "hero-front-web.png", headerH: 0,
      k: {
        secHero: [0, 0], secJars: [0, 1060], secTasks: [0, 2030], secGame: [0, 3110], secMs: [0, 4100], secRank: [0, 5010],
        heroBack: [0, 0, 1920], heroFront: [0, 0, 1920], heroFx: [0, 0, 1920, 1080],
        charOke: [77, 164, 799], charEn: [1140, 366, 603], charBig: [1238, 155, 376],
        acc: [1635, 62, 243],
        // Figma Frame 4 (17/12): nút Lịch sử 182×62, khung game "Khung Game 1" 1160×713, vùng chơi bên trong 1076×633
        lichsu: [869, 2150, 182], huongdan: [858, 3232, 205], frame: [380, 3301, 1160, 713], board: [424, 3333, 1076, 633],
        hudScore: [454, 3351, 172, 62],
        giftHist: [869, 4226, 182], glow: [178, 5167, 766], podium: [246, 5621, 594],
        f1: [364, 5230, 369], f2: [633, 5473, 226], f3: [236, 5530, 223], table: [885, 5165, 837, 765], rankEmpty: [800, 5200, 1060, 730],
        // art trang trí tách khỏi nền để chạy animation (vị trí = vị trí art gốc trong thiết kế)
        decoShark: [0, 1290, 310], decoPink: [1624, 1503, 296], decoPirate: [1270, 2475, 483], decoCat: [1632, 3418, 288], decoRed: [30, 4397, 319],
      },
      rail: { railHome: [69, 138, 62], railOke: [70, 231, 60], railDevil: [64, 326, 72], railEn: [71, 412, 58], railPirate: [62, 499, 76], railSkull: [62, 588, 76] },
      side: [1657, 244, 220],
      // Figma 16/12: 7 lu – hàng 1: 4 lu, hàng 2: 3 lu (QĐ-09)
      jars: { pos: [[273, 1250], [633, 1250], [993, 1250], [1353, 1250], [453, 1582], [813, 1582], [1173, 1582]], w: 297 },
      // Figma Frame 4: thanh điểm 2215–2315, bảng điểm 1430/2300, hàng nhiệm vụ 968×83 cách 92
      bar1: { cap: [288, 2215, 100], frame: [330, 2233, 1295], fill: [352, 2249, 1254, 43], head: 88, headY: 2221, plate: [1430, 2296, 198], fs: 26 },
      rows: { x: 292, y: 2395, step: 92, w: 968, h: 83, fs: 25, badge: [688, 17, 48], div: 761, btn: [783, 19, 142, 45], bfs: 21 },
      cards: { pos: [[364, 4315], [611, 4315], [859, 4315], [1110, 4315], [1361, 4315]], w: 230, bfs: 21, plates: false },
      bar2: { cap: [322, 4621, 81], frame: [330, 4633, 1255], fill: [353, 4648, 1226, 39], nodes: [462, 712, 962, 1213, 1463], starY: 4633, star: 65, plateY: 4695, plate: 159, rocket: 84, rocketY: 4631, end: [1528, 4611, 80] },
      pod: { 1: { fs: 26, ps: 22, n: .705, p: .787 }, 2: { fs: 17, ps: 15, n: .69, p: .78 }, 3: { fs: 17, ps: 15, n: .69, p: .78 } },
      table: { fs: 26, rowh: 66, rowgap: 10.7 },
      fx: { okeHand: [.74, .3], okeBody: [.42, .5], enMuzzle: [.03, .22], enBody: [.62, .5], bigMuzzle: [.04, .4] },
    },
    mob: {
      W: 768, H: 6850, bg: "bg-mob.jpg", heroBack: "hero-back-mob.jpg", heroFront: "hero-front-mob.png", headerH: 121,
      k: {
        secHero: [0, 0], secJars: [0, 1300], secTasks: [0, 2380], secGame: [0, 3390], secMs: [0, 4490], secRank: [0, 5540],
        heroBack: [0, 0, 768], heroFront: [0, 0, 768], heroFx: [0, 0, 768, 1380],
        charOke: [-24, 820, 400], charEn: [373, 864, 376], charBig: [336, 166, 290],
        lichsu: [279, 2478, 210], huongdan: [284, 3540, 200], frame: [54, 3620, 661], board: [74, 3640, 620, 740],
        hudScore: [96, 3660, 170, 56],
        giftHist: [279, 4598, 210], glow: [87, 5600, 598], podium: [139, 5955, 465],
        f1: [232, 5649, 288], f2: [442, 5839, 177], f3: [132, 5884, 174], table: [64, 6212, 640, 600], rankEmpty: [54, 6200, 660, 560],
      },
      // Figma mobile 16/12: 7 lu, 2 cột, lu 7 ở giữa
      jars: { pos: [[164, 1525], [414, 1525], [164, 1728], [414, 1728], [164, 1931], [414, 1931], [289, 2134]], w: 190 },
      bar1: { cap: [69, 2641, 41], frame: [68, 2648, 633], fill: [77, 2657, 618, 20], head: 44, headY: 2638, plate: [606, 2679, 97], fs: 16 },
      rows: { x: 72, y: 2741, step: 64.3, w: 618, h: 55, fs: 18.5, badge: [449, 10, 36], div: 499, btn: [509, 10, 97, 35], bfs: 15 },
      // Figma Frame 75: thanh mốc ở trên, thẻ quà kéo ngang (hiển thị tối đa 2 thẻ)
      cards: { scroll: [0, 4700, 768, 640], step: 300, w: 250, pad: 70, bfs: 22, plates: false },
      bar2: null,
      pod: { 1: { fs: 22, ps: 18, n: .707, p: .786 }, 2: { fs: 14, ps: 12, n: .69, p: .77 }, 3: { fs: 14, ps: 12, n: .687, p: .77 } },
      table: { fs: 22, rowh: 52, rowgap: 8.2 },
      fx: { okeHand: [.74, .3], okeBody: [.42, .5], enMuzzle: [.03, .22], enBody: [.62, .5], bigMuzzle: [.04, .4] },
    },
  };
  let MODE = "web", L = LAYOUT.web, U = 1, OFF = 0;

  /* ------------------------------------------------------------------
   * 3. Helpers
   * ------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (n) => Number(n).toLocaleString("vi-VN");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nowStr = () => { const d = new Date(); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }; // QĐ-12: dd/mm/yyyy hh:mm:ss
  const hashStr = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const genCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
  const IMG = (f) => `assets/img/d/${f}`;
  function toast(msg, kind = "") { const el = document.createElement("div"); el.className = `toast ${kind ? "toast--" + kind : ""}`; el.textContent = msg; $("#toastHost").appendChild(el); setTimeout(() => el.remove(), 3100); }

  /* ------------------------------------------------------------------
   * 4. Store + Api (mock server)
   * ------------------------------------------------------------------ */
  const KEY = "gungaZL_landing_v4"; // v4: 7 lu, bảng quà mới
  const blank = () => ({ user: null, points: 0, day: 2, daily: {}, once: {}, jars: {}, milestones: {}, msRemain: [14, 17, 9300, 4900, 10], history: [], gifts: [], rank: null });
  const Store = {
    s: null, subs: new Set(),
    load() { try { this.s = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { this.s = blank(); } },
    persist() { try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch {} },
    save() { this.persist(); this.subs.forEach((f) => f(this.s)); },
    on(f) { this.subs.add(f); return () => this.subs.delete(f); },
    today() { const d = this.s.day; if (!this.s.daily[d]) this.s.daily[d] = { tasks: {}, plays: CONFIG.game.playsPerDay, invitesPending: 0 }; return this.s.daily[d]; },
    taskState(t) { const bag = t.scope === "daily" ? this.today().tasks : this.s.once; if (!bag[t.id]) bag[t.id] = { done: 0, claimed: 0 }; return bag[t.id]; },
    addPoints(pts, label) { this.s.points += pts; this.s.history.unshift({ t: nowStr(), label, pts }); },
  };
  addEventListener("storage", (e) => { if (e.key === KEY) { Store.load(); Store.save(); } });
  // Không bắt buộc xác thực SĐT (PO 15/12/2026): chỉ cần đăng nhập + chọn máy chủ
  // Không có bước chọn máy chủ, không bắt buộc xác thực SĐT: đăng nhập Vplay là đủ
  const loggedIn = () => !!Store.s.user;

  const Api = {
    async login(u, p) {
      await sleep(350);
      if (!u || !p) throw new Error("Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
      if (p.length < 6) throw new Error("Mật khẩu tối thiểu 6 ký tự.");
      const prev = Store.s.user;
      // isNew: lần đầu tài khoản đăng nhập landing (server xác định) – dùng để ghi nhận lượt mời qua link
      Store.s.user = prev && prev.name === u ? { ...prev, isNew: false } : { name: u, inviteCode: genCode(), refBy: null, isNew: !Store.s.knownUsers?.includes(u) };
      Store.s.knownUsers = [...new Set([...(Store.s.knownUsers || []), u])];
      Store.save();
    },
    async logout() { Store.s.user = null; Store.save(); },
    // 17/12: Mời bạn bằng LINK landing (?ref=<mã người mời>) – bỏ hoàn toàn bước nhập code mời khi đăng nhập.
    // Server ghi nhận khi 1 tài khoản đăng nhập landing LẦN ĐẦU qua link mời hợp lệ (không phải link của chính mình):
    // người mời được cộng +20 điểm (tối đa 5 bạn/ngày, tính theo ngày GMT+7). Người được mời không nhận điểm (CXN – OQ-43).
    async applyRef(ref) {
      await sleep(200);
      ref = (ref || "").trim().toUpperCase();
      const u = Store.s.user;
      if (!/^[A-Z0-9]{6}$/.test(ref)) return { ok: false, reason: "invalid" };
      if (ref === u.inviteCode) return { ok: false, reason: "self" };
      if (!u.isNew || u.refBy) return { ok: false, reason: "old" };
      u.refBy = ref; Store.save();
      return { ok: true };
    },
    async dailyLogin() {
      const t = CONFIG.tasks[0], st = Store.taskState(t);
      if (st.claimed) return 0;
      st.done = 1; st.claimed = 1; Store.addPoints(t.reward, HIST.login); Store.save(); return t.reward;
    },
    // Thiết kế chỉ có 1 nút "Nhận điểm": bấm = thực hiện + nhận (BR-13)
    async doAndClaim(id) {
      await sleep(300);
      const t = CONFIG.tasks.find((x) => x.id === id), st = Store.taskState(t);
      if (st.claimed >= t.limit) throw new Error("Nhiệm vụ đã nhận điểm.");
      st.done = Math.min(t.limit, st.done + 1); st.claimed += 1;
      Store.addPoints(t.reward, shortName(t)); Store.save(); return t.reward;
    },
    // QĐ-09 + 17/12: người mời được cộng điểm TỰ ĐỘNG khi bạn bè đăng nhập landing lần đầu qua link mời (server xử lý)
    inviteeEntered() {
      const t = CONFIG.tasks.find((x) => x.id === "invite"), st = Store.taskState(t);
      if (st.claimed >= t.limit) return 0;
      st.claimed += 1; st.done = st.claimed;
      Store.addPoints(t.reward, HIST.invite); Store.save(); return t.reward;
    },
    async openJar(day) {
      await sleep(400);
      if (day !== Store.s.day) throw new Error("Chỉ mở được lu của ngày hôm nay.");
      if (Store.s.jars[day]) throw new Error("Bạn đã đập lu hôm nay.");
      const code = "GG" + genCode() + genCode().slice(0, 2); // server cấp giftcode từ kho code của lu ngày
      Store.s.jars[day] = true; Store.s.jarLog = Store.s.jarLog || []; Store.s.jarLog.unshift({ t: nowStr(), day, gift: CONFIG.jarReward(day).name, code }); Store.save();
      return { ...CONFIG.jarReward(day), code };
    },
    async startGame() { await sleep(150); const d = Store.today(); if (d.plays <= 0) throw new Error("Bạn đã hết lượt chơi hôm nay."); d.plays -= 1; Store.save(); },
    async endGame(score) { await sleep(250); score = Math.max(0, Math.min(CONFIG.game.maxScore, Math.floor(score))); if (score > 0) Store.addPoints(score, HIST.game); Store.save(); return score; },
    async claimMilestone(i) {
      await sleep(350);
      const m = CONFIG.milestones[i];
      if (Store.s.points < m.need) throw new Error("Chưa đủ điểm để nhận mốc này.");
      if (Store.s.milestones[i]) throw new Error("Bạn đã nhận quà mốc này.");
      if (Store.s.msRemain[i] <= 0) throw new Error("Quà mốc này đã hết.");
      // QĐ-08: mỗi mốc nhận 1 lần, KHÔNG trừ tổng điểm
      Store.s.milestones[i] = true; Store.s.msRemain[i] -= 1;
      const code = m.kind === "code" ? "GG" + genCode() + genCode().slice(0, 2) : ""; // quà ingame: server cấp giftcode; quà hiện vật: VH liên hệ gửi bưu điện
      Store.s.gifts.unshift({ t: nowStr(), gift: m.name, item: m.item, ms: i, src: `${fmt(m.need)} điểm`, code }); Store.save(); return { ...m, code };
    },
    leaderboard() {
      const hourKey = Math.floor(Date.now() / (CONFIG.rankRefreshMinutes * 60000));
      if (!Store.s.rank || Store.s.rank.hourKey !== hourKey) { Store.s.rank = { hourKey, me: Store.s.points, at: Date.now() }; Store.persist(); }
      const names = ["GàChiến99", "ÉnBayCao", "OkeKhôngKhóc", "BắnPhátChết", "XạThủGáy", "VuaHứngGà", "TrùmLông", "MèoBắnTỉa", "ThánhNổSúng", "GàMáuLửa", "LongVũ", "ChiếnThầnÉn"];
      const h = hashStr(String(hourKey));
      const nDemo = Store.s.demoRankN == null ? names.length : Store.s.demoRankN; // demo: 12 / 3 / 0 người chơi
      const list = names.slice(0, nDemo).map((n, i) => ({ name: n, pts: Math.round(11800 * Math.pow(0.86, i) + ((h >> i) % 260)) }));
      if (Store.s.user && Store.s.rank.me > 0) list.push({ name: Store.s.user.name, pts: Store.s.rank.me, me: true });
      else if (Store.s.user && list.length > 3) list.push({ name: Store.s.user.name, pts: 0, me: true });
      list.sort((a, b) => b.pts - a.pts).forEach((x, i) => (x.rank = i + 1));
      return { list, at: Store.s.rank.at, next: (hourKey + 1) * CONFIG.rankRefreshMinutes * 60000 };
    },
  };
  const myInvitesToday = () => Store.taskState(CONFIG.tasks.find((x) => x.id === "invite")).claimed;
  // Tên hiển thị ở cột "Nhiệm vụ" của popup Lịch sử nhận điểm (khớp tài liệu US-18 / BR-24)
  const HIST = { login: "Đăng nhập hàng ngày", share: "Chia sẻ Facebook", invite: "Mời bạn bè (bạn vào qua link)", fanpage: "Theo dõi Fanpage", tiktok: "Theo dõi TikTok", group: "Tham gia Group", prereg: "Đăng ký sớm", game: "Hứng gà lột điểm" };
  const shortName = (t) => HIST[t.id];

  /* ------------------------------------------------------------------
   * 5. Layout engine
   * ------------------------------------------------------------------ */
  function place(el, r) {
    if (!el || !r) return;
    el.style.left = r[0] * U + "px"; el.style.top = r[1] * U + "px";
    if (r[2] != null) el.style.width = r[2] * U + "px";
    if (r[3] != null) el.style.height = r[3] * U + "px";
  }
  function layout() {
    const cw = document.documentElement.clientWidth;
    MODE = cw <= 900 ? "mob" : "web"; L = LAYOUT[MODE];
    const sw = MODE === "web" ? Math.min(cw, 1920) : cw;
    U = sw / L.W; OFF = (cw - sw) / 2;
    document.body.classList.toggle("is-web", MODE === "web"); document.body.classList.toggle("is-mob", MODE === "mob");
    document.documentElement.classList.toggle("snap-mob", MODE === "mob"); document.documentElement.style.setProperty("--hh", L.headerH * (sw / L.W) + "px");
    const root = document.documentElement.style; root.setProperty("--u", U + "px"); root.setProperty("--k", U);
    const stage = $("#stage"); stage.style.width = sw + "px"; stage.style.height = L.H * U + "px";
    const bg = $("#bg"); if (!bg.src.endsWith(L.bg)) bg.src = IMG(L.bg);
    const hb = $("#heroBack"), hf = $("#heroFront");
    if (!hb.src.endsWith(L.heroBack)) hb.src = IMG(L.heroBack);
    if (!hf.src.endsWith(L.heroFront)) hf.src = IMG(L.heroFront);
    $$("[data-k]").forEach((el) => { const r = L.k[el.dataset.k]; if (r) place(el, r); });
    if (MODE === "web") {
      Object.entries(L.rail).forEach(([k, r]) => { const el = $(`[data-k="${k}"]`); el.style.left = OFF + r[0] * U + "px"; el.style.top = r[1] * U + "px"; el.style.width = r[2] * U + "px"; });
      const s = $("#side"); s.style.left = OFF + L.side[0] * U + "px"; s.style.top = L.side[1] * U + "px"; s.style.width = L.side[2] * U + "px"; s.style.right = "";
    } else { const s = $("#side"); s.style.left = ""; s.style.right = 24 * U + "px"; s.style.top = 128 * U + "px"; s.style.width = 230 * U + "px"; }
    renderAll(); Game.resize(); revealTick();
  }

  /* ------------------------------------------------------------------
   * 6. Modal – khung gỗ (popup.psd)
   * ------------------------------------------------------------------ */
  const Modal = {
    el: null, card: null, onClose: null, unsub: null,
    init() {
      this.el = $("#modal"); this.card = $("#modalCard");
      this.el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) this.close(); });
      addEventListener("keydown", (e) => { if (e.key === "Escape" && this.el.classList.contains("is-open")) this.close(); });
    },
    open(inner, { onClose = null, live = null, raw = false, top = false, cls = "" } = {}) {
      if (this.unsub) { this.unsub(); this.unsub = null; }
      this.card.className = "modal__card " + cls;
      this.card.innerHTML = raw ? inner : `<div class="wood"><button class="wood__x" data-close aria-label="Đóng"><img src="${IMG("pop-close.png")}" alt="" /></button><div class="wood__in ${top ? "top" : ""}">${inner}</div></div>`;
      this.onClose = onClose; this.el.classList.add("is-open"); this.el.setAttribute("aria-hidden", "false");
      if (live) this.unsub = Store.on(() => live(this.card));
      return this.card;
    },
    close(silent = false) {
      if (this.unsub) { this.unsub(); this.unsub = null; }
      this.el.classList.remove("is-open"); this.el.setAttribute("aria-hidden", "true");
      const cb = this.onClose; this.onClose = null; if (cb && !silent) cb();
    },
  };
  // Popup thông báo chung – KHÔNG có trong thiết kế (dùng khung gỗ chung)
  function msg({ title, text = "", big = "", art = "", code = "", btn = "Đồng ý", onClose, onBtn }) {
    const c = Modal.open(`${art ? `<img class="art-pop" src="${art}" alt="" />` : ""}<h3 class="h-pop">${title}</h3>${big ? `<div class="big-pop">${big}</div>` : ""}${code ? `<div class="code-pop">${esc(code)}</div>` : ""}${text ? `<p class="t-pop">${text}</p>` : ""}${code ? `<button class="copypill copypill--lg" id="mCp">Copy</button>` : ""}<button class="rbtn rbtn--pop" id="mOk"><span>${btn}</span></button>`, { onClose });
    $("#mOk", c).onclick = () => { Modal.close(); if (onBtn) setTimeout(onBtn, 200); };
    if (code) $("#mCp", c).onclick = () => copyText(code, "Đã sao chép giftcode");
  }

  /* ------------------------------------------------------------------
   * 7. Auth – dùng TRANG ĐĂNG NHẬP CỦA VPLAY (chuyển trang)
   *    Khách bấm thao tác cần tài khoản → popup "Bạn cần đăng nhập" → ĐĂNG NHẬP
   *    → chuyển sang trang Vplay kèm returnUrl (+ thao tác đang chờ)
   *    → thành công: Vplay chuyển về landing ?login=success → landing tải phiên, cộng điểm đăng nhập,
   *      popup nhập code (lần đầu), chạy tiếp thao tác đang chờ
   *    → thất bại / huỷ: về landing ?login=fail | ?login=cancel → giữ trạng thái khách, báo lỗi
   * ------------------------------------------------------------------ */
  const RESUME = { jar: (v) => onJar(+v), task: (v) => onTask(v), ms: (v) => onMs(+v), history: () => showHistory(), gifthist: () => showGiftHistory(), game: () => Game.tryStart() };
  let afterLogin = null;
  function requireLogin(next, resume) {
    if (loggedIn()) return true;
    afterLogin = next || null;
    showNeedLogin(resume);
    return false;
  }
  // Thiết kế: Popup yêu cầu đăng nhập
  function showNeedLogin(resume) {
    // Figma Frame 66 / MOBILE-1
    const c = Modal.open(`<div class="poplogin"><img src="${IMG("pop-login.png")}" alt="Bạn cần đăng nhập để thực hiện thao tác này" /><button class="poplogin__x" data-close aria-label="Đóng"></button><button class="poplogin__btn" id="goLogin" aria-label="Đăng nhập ngay"></button></div>`, { raw: true });
    $("#goLogin", c).onclick = () => goVplayLogin(resume);
  }
  // Prototype: giả lập đăng nhập (không chuyển sang trang Vplay) – yêu cầu 16/12
  async function goVplayLogin() {
    Modal.close(true);
    await Api.login(CONFIG.demoUser, "demo-login");
    toast("Đăng nhập thành công", "ok");
    setTimeout(afterVerified, 300);
  }
  // Xử lý khi trang Vplay chuyển về landing
  async function handleLoginReturn() {
    const q = new URLSearchParams(location.search), st = q.get("login");
    if (!st) return;
    const sec = q.get("sec"), resume = q.get("resume"), user = q.get("user");
    history.replaceState(null, "", location.pathname); // xoá tham số khỏi thanh địa chỉ
    if (sec && SEC[sec]) setTimeout(() => goSec(sec), 300);
    if (st === "success") {
      await Api.login(user || "vplay_user", "vplay-sso");
      toast("Đăng nhập thành công", "ok");
      if (resume) { const [k, v] = resume.split(":"); afterLogin = RESUME[k] ? () => RESUME[k](v) : null; }
      setTimeout(afterVerified, 500);
    } else if (st === "fail") {
      msg({ title: "Đăng nhập không thành công", text: "Phiên đăng nhập Vplay không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.", btn: "Đăng nhập lại", onBtn: () => goVplayLogin(resume) });
    } else if (st === "cancel") {
      toast("Bạn chưa đăng nhập");
    }
  }
  async function afterVerified() {
    const g = await Api.dailyLogin(); if (g) toast(`Đăng nhập hôm nay: +${g} điểm`, "ok");
    // Vào landing bằng link mời: server ghi nhận cho người mời (không hiện popup nhập code)
    let ref = null; try { ref = sessionStorage.getItem("gg_ref"); } catch {}
    if (ref) { try { sessionStorage.removeItem("gg_ref"); } catch {} const r = await Api.applyRef(ref); if (r.ok) toast(`Bạn đã vào sự kiện qua link mời của bạn bè`, "ok"); }
    runAfter();
  }
  function runAfter() { const f = afterLogin; afterLogin = null; if (f) f(); }

  // 17/12: Popup lấy link mời bạn (thay cho "Lấy code mời bạn") – link landing kèm mã người mời
  const inviteLink = () => `${CONFIG.landingUrl}?ref=${Store.s.user.inviteCode}`;
  function showMyLink() {
    const max = CONFIG.inviteDailyMax, used = myInvitesToday(), full = used >= max, link = inviteLink();
    const c = Modal.open(`<div class="pill is-short">Mời bạn bè</div>
      <p class="t-pop">Gửi link sự kiện này cho bạn bè. Mỗi bạn <b>đăng nhập lần đầu</b> qua link của bạn, bạn nhận <b>+${CONFIG.inviteReward} điểm</b>.</p>
      <div class="linkbox"><span>${esc(link)}</span></div>
      <p class="t-pop">Hôm nay: <b>${used}/${max}</b> bạn${full ? `<br/><small>Đã đủ ${max} bạn hôm nay, mở lại lúc 00:00 – bạn bè vẫn vào được link nhưng không cộng thêm điểm.</small>` : ""}</p>
      <div class="row-pop"><button class="rbtn rbtn--pop" id="cpLink"><span>Copy link</span></button>${navigator.share ? `<button class="rbtn rbtn--pop" id="shLink"><span>Chia sẻ</span></button>` : ""}</div>`);
    $("#cpLink", c).onclick = (e) => { copyText(link, "Đã sao chép link mời"); e.currentTarget.querySelector("span").textContent = "Đã copy"; };
    const sh = $("#shLink", c); if (sh) sh.onclick = () => navigator.share({ title: document.title, url: link }).catch(() => {});
  }
  async function copyText(v, okMsg) { try { await navigator.clipboard.writeText(v); toast(okMsg, "ok"); } catch { prompt("Sao chép:", v); } }
  /* ------------------------------------------------------------------
   * 8. Điều hướng ngoài
   * ------------------------------------------------------------------ */
  const detectOS = () => { const ua = navigator.userAgent || ""; if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios"; if (/Android/i.test(ua)) return "android"; return "desktop"; };
  const openUrl = (url, label) => (url ? window.open(url, "_blank", "noopener") : toast(`(Prototype) Chuyển tới ${label}`));
  const goStore = (k) => ({ ios: () => openUrl(CONFIG.links.appStore, "App Store"), android: () => openUrl(CONFIG.links.googlePlay, "Google Play"), apk: () => openUrl(CONFIG.links.apk, "file APK") }[k]());
  function preregister(cb) {
    const os = detectOS();
    if (os !== "desktop") { goStore(os); if (cb) cb(); return; }
    // KHÔNG có thiết kế: chọn store trên máy tính
    const c = Modal.open(`<h3 class="h-pop">Đăng ký sớm</h3><p class="t-pop">Chọn kho ứng dụng trên điện thoại của bạn</p><div class="row-pop"><button class="btn-o is-sm" data-pick="ios"><span>App Store</span></button><button class="btn-o is-sm" data-pick="android"><span>Google Play</span></button></div>`);
    $$("[data-pick]", c).forEach((b) => (b.onclick = () => { goStore(b.dataset.pick); Modal.close(); if (cb) cb(); }));
  }

  /* ------------------------------------------------------------------
   * 9. Render
   * ------------------------------------------------------------------ */
  // Figma Frame 4 / Frame 1: khách → nút ĐĂNG NHẬP; đã đăng nhập → hộp tài khoản (tên che giữa + nút thoát + tổng điểm)
  const maskName = (n) => (n.length > 7 ? `${n.slice(0, 3)}....${n.slice(-3)}` : n);
  function renderAccount() {
    const u = Store.s.user;
    const html = !u ? `<div class="acc"><button class="brick" data-act="login"><img src="${IMG("btn-login.png")}" alt="Đăng nhập" /></button></div>`
      : `<div class="accbox"><div class="accbox__top"><img class="accbox__ava" src="${IMG("appicon.png")}" alt="" /><span class="accbox__name" title="${esc(u.name)}">${esc(maskName(u.name))}</span><button class="accbox__out" data-act="logout" aria-label="Thoát" title="Thoát"><svg viewBox="0 0 24 24"><path d="M10 4H5v16h5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14 8l4 4-4 4M18 12H9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button></div><div class="accbox__pts">${fmt(Store.s.points)} điểm</div></div>`;
    $("#accWeb").innerHTML = html;
    $("#accMob").innerHTML = html;
  }

  const dm = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  function eventStart() { if (CONFIG.eventStart) return new Date(CONFIG.eventStart); const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (Store.s.day - 1)); return d; }
  function renderJars() {
    const J = L.jars, today = Store.s.day, k = J.w / 297;
    $("#jarGrid").innerHTML = Array.from({ length: CONFIG.totalDays }, (_, i) => {
      const d = i + 1, p = J.pos[i]; if (!p) return "";
      const [x, y] = p, claimed = !!Store.s.jars[d];
      const cls = claimed ? "is-claimed" : d === today ? "is-today" : d < today ? "is-missed" : "is-locked";
      // Figma: nút nhỏ dưới lu – "Xem quà" (đã nhận) / "Đập lu" (hôm nay)
      const btn = claimed ? "Xem quà" : d === today ? "Đập lu" : "";
      return `<button class="jar rv ${cls}" data-sec="jars" data-day="${d}" style="left:${x * U}px;top:${y * U}px;width:${J.w * U}px;--w:${J.w * U}px;--i:${i}"><img src="${IMG("jar.png")}" alt="Lu ngày ${d}" /><span class="jar__lbl">Ngày ${d}</span>${claimed ? `<img class="jar__check" src="${IMG("check.png")}" alt="Đã nhận" />` : ""}${btn ? `<span class="jar__btn" style="left:${71 * k * U}px;top:${247 * k * U}px;width:${156 * k * U}px;height:${44 * k * U}px;font-size:${21 * k * U}px"><b>${btn}</b></span>` : ""}</button>`;
    }).join("");
  }
  async function onJar(day) {
    const today = Store.s.day;
    if (day > today) { const d = eventStart(); d.setDate(d.getDate() + day - 1); return toast(`Lu ngày ${day} sẽ mở vào ${dm(d)}`); }
    // Lu đã đập: không mở lại lu, chỉ hiện lại quà + giftcode (QĐ-09; 17/12: KHÔNG có Lịch sử đập lu)
    if (Store.s.jars[day]) return showJarGift(day);
    if (day < today) return msg({ title: `Lu ngày ${day}`, text: "Rất tiếc, bạn đã bỏ lỡ lu của ngày này." });
    if (!requireLogin(() => onJar(day), "jar:" + day)) return;
    try { const r = await Api.openJar(day); jarPop({ kicker: "Đập lu thành công!", title: r.name, code: r.code, note: "Bấm <b>Xem quà</b> dưới lu để xem lại giftcode bất cứ lúc nào. Quay lại ngày mai để đập lu tiếp nhé!" }); }
    catch (e) { toast(e.message, "warn"); }
  }

  function showJarGift(day) {
    const g = (Store.s.jarLog || []).find((x) => x.day === day);
    jarPop({ kicker: "Bạn đã nhận", title: CONFIG.jarReward(day).name, code: g && g.code, note: g ? `Nhận lúc ${g.t}` : "" });
  }
  // Figma Frame 5 (đập lu thành công) / Frame 6 (bạn đã nhận) – art Girl cưỡi cá mập + giftcode + Copy
  function jarPop({ kicker, title, code, note }) {
    const c = Modal.open(`<div class="jarpop"><img class="jarpop__art" src="${IMG("art-shark.png")}" alt="" /><div class="jarpop__body"><p class="jarpop__k">${kicker}</p><h3 class="jarpop__t">${esc(title)}</h3>${code ? `<div class="jarpop__code">${esc(code)}</div><button class="rbtn rbtn--pop" data-copy="${esc(code)}"><span>Copy</span></button>` : ""}${note ? `<p class="jarpop__n">${note}</p>` : ""}</div></div>`, { cls: "is-jar" });
    return c;
  }
  // Figma Frame 65: giftcode + nút "Copy" nhỏ (bấm xong đổi thành "Đã copy")
  const codeCell = (c) => c ? `<span class="gcode-cell"><b>${esc(c)}</b><button class="copypill" data-copy="${esc(c)}" aria-label="Sao chép giftcode">Copy</button></span>` : "";
  const okBtn = `<button class="rbtn rbtn--pop pop-ok" data-close><span>Xác nhận</span></button>`;

  // thanh điểm nhiệm vụ: điểm hiện tại / mốc kế tiếp
  function nextMs(p) { const ms = CONFIG.milestones; const i = ms.findIndex((m) => p < m.need); return i < 0 ? null : { i, need: ms[i].need, prev: i ? ms[i - 1].need : 0 }; }
  function renderBar1() {
    const B = L.bar1, p = Store.s.points, n = nextMs(p), pct = n ? (p - n.prev) / (n.need - n.prev) : 1;
    const fw = B.fill[2] * pct, hx = B.fill[0] + fw - B.head / 2;
    $("#bar1").innerHTML = `
      <img class="b-frame" src="${IMG("bar-frame.png")}" style="left:${B.frame[0] * U}px;top:${B.frame[1] * U}px;width:${B.frame[2] * U}px" alt="" />
      <div class="b-fill" style="left:${B.fill[0] * U}px;top:${B.fill[1] * U}px;width:${Math.max(0, fw) * U}px;height:${B.fill[3] * U}px"><img src="${IMG("bar-track.png")}" alt="" /></div>
      <img class="b-cap" src="${IMG("bar-cap.png")}" style="left:${B.cap[0] * U}px;top:${B.cap[1] * U}px;width:${B.cap[2] * U}px" alt="" />
      <img class="b-head" src="${IMG("bar-head.png")}" style="left:${Math.max(B.fill[0], hx) * U}px;top:${B.headY * U}px;width:${B.head * U}px" alt="" />
      <img class="b-plate" src="${IMG("plate.png")}" style="left:${B.plate[0] * U}px;top:${B.plate[1] * U}px;width:${B.plate[2] * U}px" alt="" />
      <div class="b-platetxt" style="left:${B.plate[0] * U}px;top:${(B.plate[1] + B.plate[2] * .13) * U}px;width:${B.plate[2] * U}px;height:${B.plate[2] * .25 * U}px;font-size:${B.fs * U}px">${fmt(p)}/${n ? fmt(n.need) : "MAX"}</div>`;
  }
  function renderTasks() {
    const R = L.rows, logged = loggedIn();
    $("#taskList").innerHTML = CONFIG.tasks.map((t, i) => {
      const st = Store.taskState(t), full = st.claimed >= t.limit;
      let label = "Nhận điểm", cls = "", dis = "";
      if (t.action === "invite") label = "Lấy link"; // 17/12: đủ 5 bạn vẫn lấy được link (bạn bè vẫn vào được, chỉ không cộng điểm)
      else if (full) { label = "Đã nhận"; cls = "is-dark"; dis = "disabled"; } // QĐ-09/17-12: điểm tự cộng khi bạn vào qua link → nút mở popup link mời
      else if (t.auto && logged) { label = "Đã nhận"; cls = "is-dark"; dis = "disabled"; }
      const prog = t.limit > 1 && logged ? ` ${st.claimed}/${t.limit}` : "";
      const y = R.y + i * R.step;
      return `<div class="trow rv ${full ? "is-done" : ""}" data-sec="tasks" style="left:${R.x * U}px;top:${y * U}px;width:${R.w * U}px;height:${R.h * U}px;--fs:${R.fs};--i:${i}">
        <img class="frame" src="${IMG("task-row.png")}" alt="" />
        <span class="trow__name">${t.name}<em>${t.lim}${prog}</em></span>
        <span class="trow__badge" style="left:${R.badge[0] * U}px;top:${R.badge[1] * U}px;width:${R.badge[2] * U}px"><img src="${IMG("reward-badge.png")}" alt="" /><b>+${t.reward}</b></span>
        <span class="trow__div" style="left:${R.div * U}px"></span>
        <button class="rbtn ${cls}" ${dis} data-task="${t.id}" style="left:${R.btn[0] * U}px;top:${R.btn[1] * U}px;width:${R.btn[2] * U}px;height:${R.btn[3] * U}px;--fs:${R.bfs}"><span>${label}</span></button>
      </div>`;
    }).join("");
  }
  async function onTask(id) {
    if (!requireLogin(() => onTask(id), "task:" + id)) return;
    const t = CONFIG.tasks.find((x) => x.id === id);
    try {
      if (t.action === "invite") { showMyLink(); return; }
      if (t.action === "share") window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href.split("#")[0])}`, "_blank", "noopener,width=640,height=560");
      else if (t.action === "preregister") { preregister(async () => toast(`+${await Api.doAndClaim("prereg")} điểm`, "ok")); return; }
      else if (t.action.startsWith("link:")) { const k = t.action.slice(5); openUrl(CONFIG.links[k], k === "group" ? "Group" : k === "tiktok" ? "TikTok" : "Fanpage"); }
      toast(`+${await Api.doAndClaim(id)} điểm`, "ok");
    } catch (e) { toast(e.message, "warn"); }
  }

  function msPos(p) { // vị trí x (thiết kế) trên track mốc quà
    const B = L.bar2, ms = CONFIG.milestones.map((m) => m.need), nd = B.nodes, x0 = B.fill[0], x1 = B.fill[0] + B.fill[2];
    if (p <= 0) return x0;
    if (p < ms[0]) return x0 + (p / ms[0]) * (nd[0] - x0);
    for (let i = 0; i < ms.length - 1; i++) if (p < ms[i + 1]) return nd[i] + ((p - ms[i]) / (ms[i + 1] - ms[i])) * (nd[i + 1] - nd[i]);
    return Math.min(x1, nd[nd.length - 1] + ((p - ms[ms.length - 1]) / 3000) * (x1 - nd[nd.length - 1]));
  }
  // Figma Frame 4/75: thẻ cam + ẢNH quà (17/12: không dùng chữ); đã nhận → thẻ xám + "Đã nhận"; chưa đủ điểm → thẻ mờ
  function cardHtml(m, i, x, y, C) {
    const p = Store.s.points, h = C.w * 334 / 230, reached = p >= m.need, claimed = !!Store.s.milestones[i], remain = Store.s.msRemain[i];
    const cls = claimed ? "is-claimed" : reached && remain > 0 ? "is-open" : "is-locked";
    return `<div class="card rv ${cls}" data-sec="ms" data-mscard="${i}" title="${esc(m.name)} – ${esc(m.item)}" style="left:${x * U}px;top:${y * U}px;width:${C.w * U}px;height:${h * U}px;--i:${i}">
        <img src="${IMG("card.png")}" alt="" />
        <span class="card__img"><img src="${IMG(m.img)}" alt="${esc(m.item)}" /></span>
        <button class="bbtn ${claimed ? "is-dark" : ""}" data-ms="${i}" style="--fs:${C.bfs}"><img src="${IMG("btn-small.png")}" alt="" /><span>${claimed ? "Đã nhận" : remain <= 0 ? "Hết quà" : "Nhận ngay"}</span></button>
      </div>`;
  }
  // Mobile (Figma Frame 75): thanh mốc + thẻ quà trong 1 dải kéo ngang, hiển thị tối đa 2 thẻ
  function renderCardsMob() {
    const C = L.cards, [sx, sy, sw, sh] = C.scroll, ms = CONFIG.milestones, p = Store.s.points;
    const sc = $("#msScroll"); sc.style.left = sx * U + "px"; sc.style.top = sy * U + "px"; sc.style.width = sw * U + "px"; sc.style.height = sh * U + "px";
    const cx = (i) => C.pad + i * C.step + C.w / 2, W = C.pad * 2 + (ms.length - 1) * C.step + C.w;
    let fill = 0; for (let i = 0; i < ms.length; i++) { const prev = i ? ms[i - 1].need : 0, x0 = i ? cx(i - 1) : C.pad * .4; if (p >= ms[i].need) fill = cx(i); else { fill = x0 + Math.max(0, (p - prev) / (ms[i].need - prev)) * (cx(i) - x0); break; } }
    const top = 150;
    $("#msInner").style.width = W * U + "px"; $("#msInner").style.height = sh * U + "px";
    $("#msInner").innerHTML = `<div class="msbar" style="left:${C.pad * .3 * U}px;top:${40 * U}px;width:${(W - C.pad * .6) * U}px;height:${30 * U}px"><i style="width:${Math.max(0, fill - C.pad * .3) * U}px"></i></div>`
      + ms.map((m, i) => { const on = p >= m.need; return `<img class="b-star ${on ? "" : "is-off"}" src="${IMG("star.png")}" style="left:${(cx(i) - 30) * U}px;top:${25 * U}px;width:${60 * U}px" alt="" /><div class="msplate" style="left:${(cx(i) - 70) * U}px;top:${82 * U}px;width:${140 * U}px;height:${46 * U}px;font-size:${24 * U}px"><img src="${IMG("plate.png")}" alt="" /><span>${fmt(m.need)}</span></div>`; }).join("")
      + ms.map((m, i) => cardHtml(m, i, C.pad + i * C.step, top, C)).join("");
  }
  function renderCards() {
    if (L.cards.scroll) { $("#cards").innerHTML = ""; $("#bar2").innerHTML = ""; return renderCardsMob(); }
    const C = L.cards, p = Store.s.points;
    $("#cards").innerHTML = CONFIG.milestones.map((m, i) => cardHtml(m, i, C.pos[i][0], C.pos[i][1], C)).join("");
    if (!L.bar2) { $("#bar2").innerHTML = ""; return; }
    const B = L.bar2, x = msPos(p);
    $("#bar2").innerHTML = `
      <img class="b-frame" src="${IMG("bar-frame.png")}" style="left:${B.frame[0] * U}px;top:${B.frame[1] * U}px;width:${B.frame[2] * U}px" alt="" />
      <div class="b-fill" style="left:${B.fill[0] * U}px;top:${B.fill[1] * U}px;width:${Math.max(0, x - B.fill[0]) * U}px;height:${B.fill[3] * U}px"><img src="${IMG("bar-track.png")}" alt="" /></div>
      <img class="b-cap" src="${IMG("bar-cap.png")}" style="left:${B.cap[0] * U}px;top:${B.cap[1] * U}px;width:${B.cap[2] * U}px" alt="" />
      ${B.nodes.map((nx, i) => { const on = p >= CONFIG.milestones[i].need; return `<img class="b-star ${on ? "" : "is-off"}" src="${IMG("star.png")}" style="left:${(nx - B.star / 2) * U}px;top:${B.starY * U}px;width:${B.star * U}px" alt="" />
        <img class="b-plate" src="${IMG("plate.png")}" style="left:${(nx - B.plate / 2) * U}px;top:${B.plateY * U}px;width:${B.plate * U}px" alt="" />
        <div class="b-platetxt" style="left:${(nx - B.plate / 2) * U}px;top:${(B.plateY + B.plate * .13) * U}px;width:${B.plate * U}px;height:${B.plate * .25 * U}px;font-size:${24 * U}px">${fmt(CONFIG.milestones[i].need)}</div>`; }).join("")}
      <img class="b-rocket" src="${IMG("rocket.png")}" style="left:${(x - B.rocket / 2) * U}px;top:${B.rocketY * U}px;width:${B.rocket * U}px" alt="" />
      <img src="${IMG("bar-head.png")}" style="position:absolute;left:${B.end[0] * U}px;top:${B.end[1] * U}px;width:${B.end[2] * U}px" alt="" />`;
  }
  // Click thẻ/nút mốc: đã nhận → popup chi tiết quà; chưa nhận + đủ điều kiện → nhận luôn; chưa đủ → popup chi tiết + điều kiện
  async function onMs(i) {
    const m = CONFIG.milestones[i];
    if (Store.s.milestones[i]) return showMsGift(i);
    if (!requireLogin(() => onMs(i), "ms:" + i)) return;
    if (Store.s.points < m.need || Store.s.msRemain[i] <= 0) return showMsGift(i);
    try { await Api.claimMilestone(i); showMsGift(i, true); }
    catch (e) { toast(e.message, "warn"); }
  }
  function showMsGift(i, justClaimed = false) {
    const m = CONFIG.milestones[i], g = Store.s.gifts.find((x) => x.ms === i), remain = Store.s.msRemain[i];
    const st = justClaimed ? (g && g.code ? "Không trừ điểm · giftcode lưu trong Lịch sử đổi quà" : "Không trừ điểm · quà hiện vật gửi qua bưu điện trong 45 ngày sau sự kiện (BTC liên hệ xác nhận địa chỉ)") : g ? `Đã nhận lúc ${g.t}` : remain <= 0 ? "Quà mốc này đã hết." : !loggedIn() ? `Cần ${fmt(m.need)} điểm · đăng nhập để nhận` : `Cần ${fmt(m.need)} điểm · bạn còn thiếu ${fmt(Math.max(0, m.need - Store.s.points))} điểm`;
    // Figma Frame 68 / MOBILE-4: popup chi tiết quà (ảnh quà – tên quà – chi tiết tối đa 4 dòng – Xác nhận)
    const c = Modal.open(`<div class="giftpop">${justClaimed ? `<p class="jarpop__k">Nhận quà thành công!</p>` : ""}<img class="giftpop__img" src="${IMG(m.img)}" alt="" /><h3 class="giftpop__t">${esc(m.name)}</h3><p class="giftpop__d">${esc(m.item)}<br/>Mốc ${fmt(m.need)} điểm · số lượng ${fmt(m.qty)}<br/>${st}</p>${g && g.code ? `<div class="jarpop__code">${esc(g.code)}</div><button class="copypill copypill--lg" data-copy="${esc(g.code)}">Copy</button>` : ""}<button class="rbtn rbtn--pop" data-close><span>Xác nhận</span></button></div>`, { cls: "is-gift" });
  }

  const avaColor = (s) => `hsl(${hashStr(s) % 360} 60% 55%)`;
  function renderRanking() {
    const { list } = Api.leaderboard(), P = L.pod;
    // Figma Frame 8/76: chưa có người chơi HOẶC mới có tối đa 3 người (chỉ đủ bục top 3) → ẩn bảng, hiện art Ô Kê Chan & Én
    const few = list.length <= 3;
    $("#rankEmpty").hidden = !few; $("#rtable").hidden = few;
    [1, 2, 3].forEach((r) => {
      const x = list[r - 1], el = $(`#pod${r}`), c = P[r];
      el.innerHTML = `<img src="${IMG(`rank-frame-${r}.png`)}" alt="Hạng ${r}" />${x ? `<span class="pod__name" style="top:${c.n * 100}%;--fs:${c.fs}">${esc(x.me ? maskName(x.name) : x.name)}${x.me ? " (Bạn)" : ""}</span><span class="pod__pts" style="top:${c.p * 100}%;--fs:${c.ps}">${fmt(x.pts)} điểm</span>` : ""}`;
    });
    const rows = []; for (let r = 4; r <= Math.max(10, list.length); r++) { const x = list[r - 1]; if (!x && r > 10) break; rows.push(x ? `<div class="rrow ${x.me ? "is-me" : ""}"><span>${r}</span><span>${esc(x.me ? maskName(x.name) : x.name)}</span><span>${fmt(x.pts)} điểm</span></div>` : `<div class="rrow is-empty"><span>${r}</span><span>—</span><span>—</span></div>`); }
    $("#rankRows").innerHTML = rows.join("");
    const me = list.find((x) => x.me);
    // QĐ-10: ô cuối luôn là My rank; ẩn khi chưa đăng nhập
    $("#rankMe").hidden = !me;
    $("#rankMe").innerHTML = me ? `<div class="rrow"><span>${me.pts ? me.rank : "—"}</span><img src="${IMG("myrank.png")}" alt="My rank" /><span>${esc(maskName(me.name))}</span><span>${fmt(me.pts)} điểm</span></div>` : "";
  }
  function renderPlays() {
    const n = Store.s.user ? Store.today().plays : CONFIG.game.playsPerDay;
    if (!Game.running) {
      // Figma Frame 58 (còn lượt) / 63 (hết lượt – nút xám) / 64 (khách – Đăng nhập ngay)
      const b = $("#gameStart"), u = !!Store.s.user;
      $("#gameNote").innerHTML = u ? `Còn <b>${n}/${CONFIG.game.playsPerDay} lượt chơi miễn phí</b> hôm nay` : `Vui lòng <b>đăng nhập</b> để chơi`;
      b.disabled = u && n <= 0; b.classList.toggle("is-gray", u && n <= 0);
      b.querySelector("span").textContent = u ? "Bắt đầu chơi" : "Đăng nhập ngay";
      if (!Game.boom) Game.hud(false);
    }
  }
  function renderAll() { renderAccount(); renderJars(); renderBar1(); renderTasks(); renderCards(); renderRanking(); renderPlays(); syncDemo(); }

  /* ------------------------------------------------------------------
   * 10. Thể lệ / Lịch sử / legend minigame
   * ------------------------------------------------------------------ */
  function showRules() {
    Modal.open(`<div class="pill is-short">Thể lệ</div><div class="rules">
      <h4>1. Điều kiện</h4><ul><li>Đăng nhập bằng tài khoản Vplay (không bắt buộc xác thực số điện thoại).</li><li>Mời bạn bè bằng link sự kiện của bạn: mỗi bạn đăng nhập landing lần đầu qua link được tính 1 lượt mời, người mời nhận +${CONFIG.inviteReward} điểm; tối đa ${CONFIG.inviteDailyMax} lượt/ngày.</li><li>Sự kiện diễn ra ${CONFIG.totalDays} ngày; tất cả điểm cộng dồn để đổi quà mốc và đua top.</li></ul>
      <h4>2. Nhiệm vụ nhận điểm</h4><table><tr><th>Nhiệm vụ</th><th>Điểm</th><th>Giới hạn</th></tr>${CONFIG.tasks.map((t) => `<tr><td>${t.name}</td><td>+${t.reward}</td><td>${t.lim.replace(/[()]/g, "")}</td></tr>`).join("")}</table>
      <h4>3. Đập lu tung quà</h4><ul><li>${CONFIG.totalDays} lu, mỗi ngày 1 lu; lu của ngày nào chỉ đập được trong ngày đó, quá ngày lu bị khoá và mất quà.</li><li>Quà lu là giftcode; bấm <b>Xem quà</b> dưới lu đã đập để xem lại giftcode.</li></ul>
      <h4>4. Hứng gà lột điểm</h4><ul><li>Mỗi ngày nhận ${CONFIG.game.playsPerDay} lượt chơi miễn phí, không cộng dồn. Đầu Én +1, đầu Okechan +2. Hứng Quỷ Tím: lượt kết thúc, nhận điểm đã tích luỹ. Đạt ${CONFIG.game.maxScore} điểm là thắng, lượt tự kết thúc.</li></ul>
      <h4>5. Mốc đổi quà</h4><ul><li>Mỗi mốc chỉ nhận 1 lần; nhận quà <b>không bị trừ điểm</b>. Số lượng quà có hạn.</li></ul><table><tr><th>Mốc</th><th>Quà</th><th>Số lượng</th></tr>${CONFIG.milestones.map((m) => `<tr><td>${fmt(m.need)}</td><td>${m.name} – ${m.item}</td><td>${fmt(m.qty)}</td></tr>`).join("")}</table>
      <h4>6. Bảng xếp hạng</h4><ul><li>Xếp theo tổng điểm, cập nhật định kỳ 1 tiếng/lần; bằng điểm thì ai đạt số điểm đó trước xếp trên.</li><li>Quà đua top: hạng ${CONFIG.topPrize.rank} nhận <b>${CONFIG.topPrize.name}</b> (${CONFIG.topPrize.qty} giải).</li></ul>
      <h4>7. Lưu ý</h4><ul><li>Giftcode có hạn sử dụng 1 tháng kể từ khi game chính thức Open Beta.</li><li>Quà hiện vật gửi qua bưu điện trong vòng 45 ngày sau khi chương trình kết thúc; thắc mắc liên hệ Fanpage hoặc trang hỗ trợ Vplay.</li><li>Quyết định của BTC là quyết định cuối cùng.</li></ul></div>`, { top: true });
  }
  // Thiết kế: Popup lịch sử nhận điểm – theo yêu cầu: bỏ cột "Trạng thái", thay bằng "Ngày nhận"
  function showHistory() {
    if (!requireLogin(showHistory, "history")) return;
    // Figma Frame 7 / MOBILE-5: STT | Nhiệm vụ | Số điểm | Thời gian (dd/mm/yyyy hh:mm:ss – QĐ-12) + Xác nhận
    const body = () => { const h = Store.s.history, n = Math.max(6, h.length); return Array.from({ length: n }, (_, i) => { const x = h[i]; return `<tr><td>${x ? pad(i + 1) : ""}</td><td>${x ? esc(x.label) : ""}</td><td>${x ? `${fmt(x.pts)} điểm` : ""}</td><td>${x ? x.t : ""}</td></tr>`; }).join(""); };
    Modal.open(`<div class="pill">Lịch sử nhận điểm</div><div class="tblwrap"><table class="tbl"><thead><tr><th style="width:10%">STT</th><th style="width:34%">Nhiệm vụ</th><th style="width:20%">Số điểm</th><th>Thời gian</th></tr></thead><tbody data-h>${body()}</tbody></table></div>${okBtn}`,
      { top: true, live: (c) => { $("[data-h]", c).innerHTML = body(); } });
  }
  // Thiết kế: Popup lịch sử đổi quà (chưa có nút mở trong thiết kế landing)
  function showGiftHistory() {
    if (!requireLogin(showGiftHistory, "gifthist")) return;
    const g = Store.s.gifts, n = Math.max(5, g.length);
    // Figma Frame 65 / MOBILE-2: STT | Tên quà | Giftcode (Copy) | Thời gian + Xác nhận
    Modal.open(`<div class="pill">Lịch sử đổi quà</div><div class="tblwrap"><table class="tbl"><thead><tr><th style="width:10%">STT</th><th style="width:24%">Tên quà</th><th style="width:38%">Giftcode</th><th>Thời gian</th></tr></thead><tbody>${Array.from({ length: n }, (_, i) => { const x = g[i]; return `<tr><td>${x ? pad(i + 1) : ""}</td><td>${x ? `${esc(x.gift)}<br/><small>${esc(x.item || "")}</small>` : ""}</td><td>${x ? (x.code ? codeCell(x.code) : "<small>Quà hiện vật – BTC liên hệ gửi bưu điện</small>") : ""}</td><td>${x ? x.t : ""}</td></tr>`; }).join("")}</tbody></table></div>${g.length ? "" : `<p class="t-pop empty">Bạn chưa đổi quà mốc nào.</p>`}${okBtn}`, { top: true });
  }
  // Thiết kế: popup-thele.psd – chú giải minigame
  function showLegend() {
    Modal.open(`<img class="legend-art" src="${IMG("char-oke.png")}" alt="" /><div class="legend">
      <div class="legend__c"><img src="${IMG("head-en.png")}" alt="" /><b>Đầu Én</b><i>+1</i></div>
      <div class="legend__c"><img src="${IMG("head-oke.png")}" alt="" /><b>Đầu Okechan</b><i>+2</i></div>
      <div class="legend__c"><img src="${IMG("head-devil.png")}" alt="" /><b>Quỷ Tím</b><i class="p">Thua</i></div></div>
      <p class="t-pop">Mỗi ngày đăng nhập nhận <b>2 lượt chơi</b> miễn phí.<br/>Điểm cộng vào tổng điểm để đổi quà và đua top.</p>`);
  }

  /* ------------------------------------------------------------------
   * 11. Hero – Én bắn đạn, Okechan ném gạch (thiết kế: Okechan cầm gạch, Én & Big Daddy cầm súng)
   * ------------------------------------------------------------------ */
  const Battle = {
    turn: 0, active: true,
    init() {
      new IntersectionObserver(([e]) => (this.active = e.isIntersecting)).observe($("#charOke"));
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const loop = () => setTimeout(() => { if (this.active && !document.hidden) this.fire(); loop(); }, 1300);
      loop();
    },
    pt(el, fx, fy) { const fxEl = $("#fx").getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left + r.width * fx - fxEl.left, y: r.top + r.height * fy - fxEl.top }; },
    fire() {
      const F = L.fx, oke = $("#charOke"), en = $("#charEn"), big = $("#charBig"), fx = $("#fx");
      const t = this.turn++ % 3;
      let from, to, target, cls;
      if (t === 1) { from = this.pt(oke, ...F.okeHand); to = this.pt(en, ...F.enBody); target = en; cls = "brickfly"; }
      else { const sh = t === 0 ? en : big; from = this.pt(sh, ...(t === 0 ? F.enMuzzle : F.bigMuzzle)); to = this.pt(oke, ...F.okeBody); target = oke; cls = "shot"; }
      to.x += (Math.random() - .5) * 40 * U; to.y += (Math.random() - .5) * 40 * U;
      const el = document.createElement("div"); el.className = cls; fx.appendChild(el);
      const w = el.offsetWidth / 2, h = el.offsetHeight / 2, ang = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
      const kf = cls === "shot"
        ? [{ transform: `translate(${from.x - w}px,${from.y - h}px) rotate(${ang}deg) scale(.5)` }, { transform: `translate(${to.x - w}px,${to.y - h}px) rotate(${ang}deg) scale(1.1)` }]
        : [{ transform: `translate(${from.x - w}px,${from.y - h}px) rotate(0)` }, { transform: `translate(${(from.x + to.x) / 2 - w}px,${Math.min(from.y, to.y) - 160 * U - h}px) rotate(360deg)`, offset: .5 }, { transform: `translate(${to.x - w}px,${to.y - h}px) rotate(720deg)` }];
      el.animate(kf, { duration: cls === "shot" ? 560 : 800, easing: "linear" }).onfinish = () => {
        el.remove();
        const b = document.createElement("div"); b.className = "boom"; b.style.left = to.x + "px"; b.style.top = to.y + "px"; fx.appendChild(b); setTimeout(() => b.remove(), 460);
        const p = document.createElement("div"); p.className = "pow"; p.textContent = ["BÙM!", "CHÍU!", "ĐOÀNG!", "Ò Ó O!", "BỤP!"][Math.floor(Math.random() * 5)]; p.style.left = to.x + "px"; p.style.top = to.y + "px"; fx.appendChild(p); setTimeout(() => p.remove(), 820);
        target.classList.remove("is-hit"); void target.offsetWidth; target.classList.add("is-hit");
      };
    },
  };

  /* ------------------------------------------------------------------
   * 12. Minigame hứng gà
   * ------------------------------------------------------------------ */
  const Game = {
    running: false, imgs: {}, items: [], floats: [], score: 0, t: 0, spawnT: 0, dragging: false, keys: {}, W: 1250, H: 735,
    init() {
      this.cv = $("#gameCanvas"); this.ctx = this.cv.getContext("2d");
      // Sprite xuất 2x từ Figma (Frame 61): đầu Én / Ô Kê Chan / Quỷ Tím, túi quà, hiệu ứng BÙM
      Object.entries({ "head-en": "g-en.png", "head-oke": "g-oke.png", "head-devil": "g-devil.png", sack: "g-sack.png", boom: "g-boom.png" }).forEach(([k, f]) => { const im = new Image(); im.src = IMG(f); im.onload = () => this.draw(); this.imgs[k] = im; });
      const toX = (e) => { const r = this.cv.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * this.W; };
      this.cv.addEventListener("pointerdown", (e) => { if (!this.running) return; this.dragging = true; this.cv.setPointerCapture(e.pointerId); this.bx = this.clamp(toX(e)); });
      this.cv.addEventListener("pointermove", (e) => { if (this.dragging) this.bx = this.clamp(toX(e)); });
      ["pointerup", "pointercancel"].forEach((ev) => this.cv.addEventListener(ev, () => (this.dragging = false)));
      addEventListener("keydown", (e) => { if (this.running && /Arrow(Left|Right)/.test(e.key)) { this.keys[e.key] = true; e.preventDefault(); } });
      addEventListener("keyup", (e) => (this.keys[e.key] = false));
      $("#gameStart").onclick = () => this.tryStart();
      $("#resBtn").onclick = () => this.tryStart();
    },
    resize() {
      const b = L.k.board; this.W = b[2]; this.H = b[3];
      this.sz = MODE === "web" ? 104 : 92; this.bw = MODE === "web" ? 200 : 190; this.bh = this.bw * 298 / 400;
      const dpr = Math.min(2, devicePixelRatio || 1);
      this.cv.width = this.W * U * dpr; this.cv.height = this.H * U * dpr;
      this.ctx.setTransform(U * dpr, 0, 0, U * dpr, 0, 0);
      if (this.bx == null || !this.running) this.bx = this.W / 2;
      this.draw();
    },
    clamp(x) { return Math.max(this.bw / 2, Math.min(this.W - this.bw / 2, x)); },
    async tryStart() {
      if (!requireLogin(() => this.tryStart(), "game")) return;
      try { await Api.startGame(); } catch (e) { toast(e.message, "warn"); return; }
      Object.assign(this, { items: [], floats: [], score: 0, t: 0, spawnT: .3, running: true, bx: this.W / 2, boom: null });
      $("#gameOverlay").hidden = true; $("#gameResult").hidden = true; $("#gScore").textContent = "0"; this.hud(true); renderPlays();
      this.last = performance.now(); requestAnimationFrame((t) => this.tick(t));
    },
    spawn() {
      const pP = Math.min(.62, .14 + this.t * .011);
      const type = Math.random() < pP ? "head-devil" : Math.random() < .6 ? "head-en" : "head-oke";
      let x, n = 0; do { x = this.sz / 2 + Math.random() * (this.W - this.sz); n++; } while (n < 6 && this.items.some((it) => it.y < this.sz * 1.4 && Math.abs(it.x - x) < this.sz * 1.1));
      this.items.push({ type, x, y: -this.sz, vy: 80 + this.t * 3.5, rot: Math.random() * 6, vr: (Math.random() - .5) * 3 });
    },
    tick(now) {
      if (!this.running) return;
      const dt = Math.min(.033, (now - this.last) / 1000); this.last = now; this.t += dt;
      const g = (260 + this.t * 10) * (this.H / 735);
      if (this.keys.ArrowLeft) this.bx = this.clamp(this.bx - 700 * dt);
      if (this.keys.ArrowRight) this.bx = this.clamp(this.bx + 700 * dt);
      this.spawnT -= dt; if (this.spawnT <= 0) { this.spawn(); this.spawnT = Math.max(.36, .95 - this.t * .018); }
      const top = this.H - this.bh - 10;
      for (const it of this.items) {
        it.vy += g * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
        const caught = it.y + this.sz * .35 >= top + this.bh * .15 && it.y - this.sz * .2 <= top + this.bh * .45 && Math.abs(it.x - this.bx) < this.bw * .42;
        if (caught) {
          it.dead = true;
          if (it.type === "head-devil") return this.end("lose"); // Figma Frame 61: khói tím "BÙM!" phủ lên túi quà rồi mới hiện kết quả
          const pts = it.type === "head-en" ? CONFIG.game.points.en : CONFIG.game.points.oke;
          this.score += pts; this.squash = 1; this.floats.push({ x: it.x, y: top, txt: `+${pts}`, c: "#ffe066", life: 1 });
          if (this.score >= CONFIG.game.maxScore) { this.score = CONFIG.game.maxScore; return this.end("win"); }
        } else if (it.y > this.H + this.sz) it.dead = true;
      }
      this.items = this.items.filter((i) => !i.dead);
      this.floats.forEach((f) => { f.y -= 50 * dt; f.life -= dt * 1.2; }); this.floats = this.floats.filter((f) => f.life > 0);
      if (this.squash) this.squash = Math.max(0, this.squash - dt * 5);
      $("#gScore").textContent = this.score; this.draw(); requestAnimationFrame((t) => this.tick(t));
    },
    hud(on) { const h = $("[data-k=hudScore]"); if (h) h.hidden = !on; },
    async end(kind) {
      this.running = false;
      const apiP = Api.endGame(this.score);
      if (kind === "lose") { // hiệu ứng BÙM ~0,9s
        this.boom = { t0: performance.now() };
        await new Promise((res) => { const f = (t) => { const k = (t - this.boom.t0) / 900; this.boom.k = Math.min(1, k); this.draw(); if (k < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      } else this.draw();
      const pts = await apiP, left = Store.today().plays;
      setTimeout(() => {
        // Figma Frame 60 (thua – còn lượt) / Frame 62 (thua – hết lượt, nút Chơi tiếp xám); thắng (đạt 200 – QĐ-07): banner Chiến thắng (chưa có Figma)
        const res = $("#gameResult"); res.dataset.state = kind === "win" ? "win" : left > 0 ? "lose-more" : "lose-out";
        $("#resBanner").src = IMG("win.png");
        $("#resTtl").textContent = kind === "win" ? "Chiến thắng!" : "Trúng quỷ tím!";
        $("#resPts").textContent = `+${fmt(pts)} điểm`;
        $("#resLeft").innerHTML = `Lượt chơi đã kết thúc. Còn <b>${left} lượt chơi miễn phí</b> hôm nay.`;
        const rb = $("#resBtn"); rb.disabled = left <= 0; rb.classList.toggle("is-gray", left <= 0);
        this.items = []; this.floats = []; this.boom = null; this.draw(); this.hud(false);
        res.hidden = false; renderPlays();
      }, kind === "lose" ? 150 : 400);
    },
    draw() {
      const c = this.ctx; if (!c) return;
      const W = this.W, H = this.H;
      c.clearRect(0, 0, W, H); // nền chiến trường là ảnh (CSS) – canvas trong suốt
      const playing = this.running || this.boom;
      if (!playing) return; // màn bắt đầu / kết quả: không vẽ túi + vật rơi (Figma Frame 58/60/62)
      for (const it of this.items) { const im = this.imgs[it.type]; if (!im || !im.complete) continue; c.save(); c.translate(it.x, it.y); c.rotate(Math.sin(it.rot) * .3); const w = this.sz, h = w * im.height / im.width; c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
      const s = this.imgs.sack, sy = H - this.bh - 10; if (s && s.complete) { const k = (this.squash || 0) * .1, w = this.bw * (1 + k), h = this.bh * (1 - k); c.drawImage(s, this.bx - w / 2, H - h - 10, w, h); }
      if (this.boom && this.imgs.boom.complete) { // khói tím BÙM! (to dần rồi giữ)
        const k = this.boom.k || 0, e = k < .35 ? k / .35 : 1, bw = this.bw * 1.55 * (.4 + .6 * e) * (1 + .04 * Math.sin(k * 20)), bh = bw * this.imgs.boom.height / this.imgs.boom.width;
        c.globalAlpha = Math.min(1, k * 4); c.drawImage(this.imgs.boom, this.bx - this.bw * .28 - bw / 2, sy + this.bh * .05 - bh / 2, bw, bh); c.globalAlpha = 1;
      }
      c.textAlign = "center"; c.font = `800 ${this.sz * .4}px 'Baloo 2', sans-serif`; c.lineWidth = 6;
      for (const f of this.floats) { c.globalAlpha = Math.max(0, f.life); c.strokeStyle = "#5a1a00"; c.strokeText(f.txt, f.x, f.y); c.fillStyle = f.c; c.fillText(f.txt, f.x, f.y); }
      c.globalAlpha = 1;
    },
  };

  /* ------------------------------------------------------------------
   * 13. Chrome: điều hướng, rail active, drawer, demo
   * ------------------------------------------------------------------ */
  const SEC = { hero: "secHero", jars: "secJars", tasks: "secTasks", game: "secGame", milestones: "secMs", ranking: "secRank" };
  const secTop = (id) => Math.max(0, L.k[SEC[id]][1] * U - L.headerH * U);
  function goSec(id) { if (!L.k[SEC[id]]) return; Snap.to(secTop(id)); }

  /* 17/12: Cuộn theo section – cuộn xuống: section kế tiếp hiện TRỌN màn hình; cuộn lên: về hẳn section phía trên.
     Máy tính: bắt sự kiện con lăn / bàn phím. Điện thoại: CSS scroll-snap (proximity) để không cản vuốt tự nhiên. */
  const Snap = {
    busy: false, quiet: 0,
    stops() { const v = Object.keys(SEC).map(secTop), end = document.documentElement.scrollHeight - innerHeight; return [...v.filter((y) => y < end - 4), end].sort((a, b) => a - b); },
    to(y, dur = 720) {
      y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight));
      const y0 = scrollY, d = y - y0; if (Math.abs(d) < 2) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scrollTo(0, y); return; }
      this.busy = true; const t0 = performance.now(), ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const f = (t) => { const k = Math.min(1, (t - t0) / dur); scrollTo(0, y0 + d * ease(k)); if (k < 1) requestAnimationFrame(f); else { this.quietUntil = performance.now() + 260; setTimeout(() => (this.busy = false), 260); } };
      requestAnimationFrame(f);
    },
    step(dir) {
      const y = scrollY, st = this.stops();
      if (dir > 0) {
        const next = st.find((v) => v > y + 6); if (next == null) return;
        // section hiện tại cao hơn màn hình: cuộn nốt phần còn lại trước khi sang section sau
        const tgt = next - y > innerHeight * 1.08 ? Math.min(next, y + innerHeight * .85) : next;
        this.to(tgt);
      } else {
        const prev = [...st].reverse().find((v) => v < y - 6); this.to(prev == null ? 0 : prev);
      }
    },
    scrollable(el, dy) { for (let n = el; n && n !== document.body; n = n.parentElement) { if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) { if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true; } } return false; },
    init() {
      addEventListener("wheel", (e) => {
        if (MODE !== "web" || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        if ($("#modal").classList.contains("is-open") || e.target.closest(".demo")) return;
        if (this.scrollable(e.target, e.deltaY)) return;
        e.preventDefault();
        if (this.busy) return;
        if (Math.abs(e.deltaY) < 3) return;
        this.step(Math.sign(e.deltaY));
      }, { passive: false });
      addEventListener("keydown", (e) => {
        if (MODE !== "web" || $("#modal").classList.contains("is-open") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        const dn = ["ArrowDown", "PageDown", " "].includes(e.key), up = ["ArrowUp", "PageUp"].includes(e.key);
        if (!dn && !up) return; e.preventDefault(); if (!this.busy) this.step(dn ? 1 : -1);
      });
    },
  };
  /* Hiệu ứng xuất hiện theo section (cuộn xuống: trồi lên từ dưới; cuộn lên: rơi xuống từ trên) – chạy lại mỗi lần section vào màn hình */
  let lastY = 0;
  function revealTick() {
    const st = $("#stage"), y = scrollY, vh = innerHeight;
    if (y !== lastY) st.style.setProperty("--rvy", (y > lastY ? 60 : -60) * U + "px"); lastY = y;
    const ids = Object.keys(SEC), tops = ids.map((id) => L.k[SEC[id]][1] * U), H = L.H * U;
    ids.forEach((id, i) => { const a = tops[i], b = i < ids.length - 1 ? tops[i + 1] : H, vis = Math.min(b, y + vh) - Math.max(a, y); st.classList.toggle("sv-" + id, vis > Math.min(vh, b - a) * .3); });
  }
  function railActive() {
    if (MODE !== "web") return;
    const y = scrollY + innerHeight * .4; let cur = "hero";
    Object.entries(SEC).forEach(([id, k]) => { if (L.k[k][1] * U <= y) cur = id; });
    $$("#rail [data-nav]").forEach((b) => b.classList.toggle("is-active", b.dataset.nav === cur));
  }
  function syncDemo() { $("#demoDay").max = CONFIG.totalDays; $("#demoDay").value = Store.s.day; $("#demoDayVal").textContent = Store.s.day; }
  function bind() {
    document.addEventListener("click", (e) => {
      const cpb = e.target.closest("[data-copy]"); if (cpb) { copyText(cpb.dataset.copy, "Đã sao chép giftcode"); if (cpb.classList.contains("copypill")) { cpb.textContent = "Đã copy"; cpb.classList.add("is-done"); } else { const sp = cpb.querySelector("span"); if (sp) sp.textContent = "Đã copy"; } return; }
      const t = e.target;
      if (!t.closest("#side") && !t.closest("[data-act=sidetoggle]")) $("#side").classList.remove("is-open");
      const nav = t.closest("[data-nav]"); if (nav) { goSec(nav.dataset.nav); }
      if (t.closest("[data-drawer-close]")) $("#drawer").classList.remove("is-open");
      if (nav) return;
      const op = t.closest("[data-open]");
      if (op) { const k = op.dataset.open; ({ rules: showRules, history: showHistory, gifthist: showGiftHistory, legend: showLegend, promo: () => { op.classList.add("is-gone"); setTimeout(() => op.remove(), 400); } }[k] || (() => {}))(); return; }
      const ac = t.closest("[data-act]");
      if (ac) { const a = ac.dataset.act; if (a === "sidetoggle") { const o = $("#side").classList.toggle("is-open"); ac.setAttribute("aria-expanded", o); return; } if (a === "sidecollapse") { const c = $("#side").classList.toggle("is-collapsed"); ac.setAttribute("aria-expanded", !c); try { localStorage.setItem("gg_side", c ? "0" : "1"); } catch {} return; } if (a === "sideclose") { $("#side").classList.remove("is-open"); return; } if (a === "login") goVplayLogin(); if (a === "logout") { Api.logout(); toast("Đã đăng xuất"); } if (a === "accmenu") msg({ title: esc(Store.s.user.name), text: `Tổng điểm: <b>${fmt(Store.s.points)}</b>`, btn: "Thoát tài khoản", onBtn: () => { Api.logout(); toast("Đã đăng xuất"); } }); return; }
      const st = t.closest("[data-store]"); if (st) { goStore(st.dataset.store); return; }
      const lk = t.closest("[data-link]"); if (lk) { openUrl(CONFIG.links[lk.dataset.link], lk.title || "liên kết"); return; }
      const a2 = t.closest("[data-action]");
      if (a2) { const a = a2.dataset.action; if (a === "prereg") preregister(() => { if (loggedIn()) Api.doAndClaim("prereg").then((p) => toast(`+${p} điểm`, "ok")).catch(() => {}); }); if (a === "nap" || a === "quatai") toast("Chức năng ngoài phạm vi S001 – cần xác nhận"); return; }
      const jar = t.closest("[data-day]"); if (jar) { onJar(+jar.dataset.day); return; }
      const tk = t.closest("[data-task]"); if (tk) { onTask(tk.dataset.task); return; }
      const ms = t.closest("[data-ms],[data-mscard]"); if (ms) { onMs(+(ms.dataset.ms ?? ms.dataset.mscard)); return; }

    }, true);
    $("#burger").onclick = () => $("#drawer").classList.add("is-open");
    addEventListener("scroll", () => { railActive(); revealTick(); }, { passive: true });
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
    $("#demoToggle").onclick = () => $("#demo").classList.toggle("is-open");
    $("#demoDay").oninput = (e) => { Store.s.day = +e.target.value; Store.save(); if (loggedIn()) Api.dailyLogin(); };
    $("#demo").addEventListener("click", (e) => {
      const k = e.target.dataset.demo; if (!k) return;
      if (k === "points") { Store.addPoints(1000, "[Demo] Cộng điểm"); Store.save(); }
      if (k === "friend") { if (!Store.s.user) return toast("Đăng nhập trước", "warn"); if (myInvitesToday() >= CONFIG.inviteDailyMax) return toast(`Đã đủ ${CONFIG.inviteDailyMax} bạn hôm nay – bạn này không được cộng điểm`, "warn"); const pts = Api.inviteeEntered(); toast(`1 bạn vừa đăng nhập qua link mời của bạn · +${pts} điểm`, "ok"); }
      if (k === "newday") { Store.s.day = Math.min(CONFIG.totalDays, Store.s.day + 1); Store.save(); if (loggedIn()) Api.dailyLogin(); }
      if (k === "note") document.body.classList.toggle("show-note");
      if (k === "emptyrank") { const cyc = [null, 3, 0], cur = cyc.indexOf(Store.s.demoRankN ?? null); Store.s.demoRankN = cyc[(cur + 1) % 3]; Store.s.rank = null; Store.save(); toast(`BXH demo: ${Store.s.demoRankN == null ? "đầy đủ" : Store.s.demoRankN ? "chỉ có 3 người chơi" : "chưa có người chơi"}`); }
      if (k === "reset") { localStorage.removeItem(KEY); Store.s = blank(); Store.save(); }
    });
    
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  // QĐ-14: Big Daddy chạy quanh màn hình; bấm vào thì biến mất (tải lại trang xuất hiện lại)
  const BigDaddy = {
    init() {
      const el = $("#promo"); if (!el) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let x = innerWidth * .7, y = innerHeight * .6, tx = x, ty = y, last = performance.now(), wait = 0;
      const pick = () => { const w = el.offsetWidth || 120, h = el.offsetHeight || 130; tx = 10 + Math.random() * Math.max(10, innerWidth - w - 20); ty = 80 + Math.random() * Math.max(10, innerHeight - h - 100); };
      pick();
      const step = (t) => {
        if (!document.body.contains(el)) return;
        const dt = Math.min(.05, (t - last) / 1000); last = t;
        if (wait > 0) wait -= dt; else {
          const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy), sp = 140;
          if (d < 4) { wait = 1 + Math.random() * 1.5; pick(); } else { x += dx / d * Math.min(d, sp * dt); y += dy / d * Math.min(d, sp * dt); el.classList.toggle("is-flip", dx < 0); }
        }
        el.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
  };
  Store.load(); Modal.init(); Game.init(); bind(); BigDaddy.init();
  Store.on(renderAll);
  try { if (localStorage.getItem("gg_side") === "0") $("#side").classList.add("is-collapsed"); } catch {}
  layout(); Battle.init(); railActive(); Snap.init();
  window.GG = { Game, Store, Api }; // hỗ trợ kiểm thử / chụp màn (prototype)
  if (new URLSearchParams(location.search).get("note") === "1") document.body.classList.add("show-note");
  const ref = new URLSearchParams(location.search).get("ref"); if (ref) { try { sessionStorage.setItem("gg_ref", ref); } catch {} }
  if (new URLSearchParams(location.search).get("login")) handleLoginReturn();
  else if (loggedIn()) Api.dailyLogin().then((g) => g && toast(`Đăng nhập hôm nay: +${g} điểm`, "ok"));
})();
