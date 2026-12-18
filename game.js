/* eslint-disable */
/* GiftDrop v2 — Matte Obsidian TG Gifts & NFT Simulator Engine */
(function () {
  'use strict';

  const CATALOG = window.TG_GIFTS_CATALOG || [];
  const TG_MODELS = window.TG_MODELS || {};
  const TG_BACKDROPS = window.TG_BACKDROPS || [];
  const BY_ID = new Map(CATALOG.map((g) => [g.id, g]));

  function modelImgUrl(tgName, modelName) {
    return `https://cdn.changes.tg/gifts/models/${encodeURIComponent(tgName)}/png/${encodeURIComponent(modelName)}.png`;
  }

  function safeImgTag(src, fb, em, cls, alt) {
    if (!src) return `<span class="em">${em || '🎁'}</span>`;
    const safeFb = (fb || '').replace(/'/g, '');
    const safeAlt = String(alt || '').replace(/"/g, '&quot;');
    const safeEm = String(em || '🎁').replace(/'/g, '');
    return `<img class="${cls}" src="${src}" alt="${safeAlt}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="if(this.dataset.fb&&this.src!==this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb='';}else{var s=document.createElement('span');s.className='em';s.textContent='${safeEm}';this.replaceWith(s);}" data-fb="${safeFb}" />`;
  }
  const TON_RATE = 180;
  const SAVE_PREFIX = 'giftdrop_v2_slot_';
  const ACTIVE_SLOT_KEY = 'giftdrop_v2_active_slot';

  const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };
  const RARITY_LABEL = {
    common: 'Common',
    uncommon: 'Uncommon',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
    mythic: 'Mythic',
  };

  // Subtle geometric SVG pattern backdrops (authentic collectible card feel)
  const PATTERNS = [
    `url("data:image/svg+xml,%3Csvg width='26' height='26' viewBox='0 0 26 26' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M13 3l2.2 6.8H22l-5.5 4 2.1 6.7L13 16.4l-5.6 4.1 2.1-6.7L4 9.8h6.8z' fill='%23fff' fill-opacity='0.055'/%3E%3C/svg%3E")`,
    `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 2l9 10-9 10L3 12z' fill='none' stroke='%23fff' stroke-opacity='0.06' stroke-width='1'/%3E%3C/svg%3E")`,
    `url("data:image/svg+xml,%3Csvg width='28' height='28' viewBox='0 0 28 28' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='14' cy='14' r='7' fill='none' stroke='%23fff' stroke-opacity='0.055' stroke-width='1'/%3E%3Ccircle cx='14' cy='14' r='1.5' fill='%23fff' fill-opacity='0.07'/%3E%3C/svg%3E")`,
    `url("data:image/svg+xml,%3Csvg width='26' height='26' viewBox='0 0 26 26' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M13 1l10.4 6v12L13 25 2.6 19V7z' fill='none' stroke='%23fff' stroke-opacity='0.055' stroke-width='1'/%3E%3C/svg%3E")`,
    `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 4v16M4 12h16' stroke='%23fff' stroke-opacity='0.05' stroke-width='1'/%3E%3C/svg%3E")`,
    `url("data:image/svg+xml,%3Csvg width='26' height='14' viewBox='0 0 26 14' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 7 Q6.5 1 13 7 T26 7' fill='none' stroke='%23fff' stroke-opacity='0.06' stroke-width='1'/%3E%3C/svg%3E")`,
  ];

  const MODELS = [
    { name: 'Classic', mult: 1.0, w: 30 },
    { name: 'Cobalt', mult: 1.08, w: 18 },
    { name: 'Emerald', mult: 1.14, w: 14 },
    { name: 'Ruby', mult: 1.20, w: 11 },
    { name: 'Cyber', mult: 1.28, w: 8 },
    { name: 'Frost', mult: 1.32, w: 6 },
    { name: 'Sakura', mult: 1.40, w: 5 },
    { name: 'Onyx', mult: 1.60, w: 3.5 },
    { name: 'Royal Gold', mult: 1.95, w: 2.5 },
    { name: 'Holo Void', mult: 2.50, w: 1.2 },
    { name: 'Diamond', mult: 3.20, w: 0.8 },
  ];

  const BACKDROPS = [
    { name: 'Deep Slate', bg: '#181c24', w: 20 },
    { name: 'Midnight', bg: '#132036', w: 18 },
    { name: 'Pine', bg: '#112922', w: 14 },
    { name: 'Burgundy', bg: '#301520', w: 12 },
    { name: 'Plum', bg: '#261838', w: 10 },
    { name: 'Bronze', bg: '#2e2214', w: 9 },
    { name: 'Petrol', bg: '#112b33', w: 7 },
    { name: 'Obsidian', bg: '#141518', w: 5 },
    { name: 'Imperial Gold', bg: '#3d2f11', w: 3 },
    { name: 'Velvet Rose', bg: '#3d152a', w: 2 },
  ];

  const BOT_HANDLES = [
    '@ton_shark', '@pepe_holder', '@durov_fan', '@nft_hunter',
    '@snoop_rus', '@crypto_katya', '@gift_king', '@mint_zero',
    '@star_whale', '@fragment_pro', '@tg_collector', '@vortex_ton',
  ];

  const PLAYER_COLORS = ['#29a9eb', '#e5b84b', '#30d158', '#a777e3', '#f05a7e', '#f59e0b', '#38bdf8'];

  // 8 curated cases covering ALL 163 real Telegram gifts (zero unreachable!)
  const CASES = [
    {
      id: 'starter', name: 'Стартовый', price: 50, color: '#8e96a4',
      desc: 'Базовые подарки и недорогие лимитки для разгона.',
      filter: (g) => g.floor <= 800,
      weights: { common: 66, uncommon: 24, rare: 9, epic: 1 },
    },
    {
      id: 'classic', name: 'Классика TG', price: 220, color: '#43b581',
      desc: 'Сезоны 2024–2025: B-Day, Desk Calendar, Homemade Cake, Lol Pop.',
      filter: (g) => g.floor >= 15 && g.floor <= 4500,
      weights: { common: 34, uncommon: 35, rare: 23, epic: 7.5, legendary: 0.5 },
    },
    {
      id: 'seasonal', name: 'Сезоны 2024–26', price: 600, color: '#3b9eff',
      desc: 'Огромный пул обычных, лимиток и NFT всех волн.',
      filter: (g) => g.floor >= 100 && g.floor <= 16000,
      weights: { common: 12, uncommon: 26, rare: 36, epic: 22, legendary: 3.8, mythic: 0.2 },
    },
    {
      id: 'nft_pack', name: 'Коллекция NFT', price: 1600, color: '#a777e3',
      desc: 'Только NFT: гарантия номера, модели и редкого фона.',
      filter: (g) => g.type === 'nft' && g.floor <= 30000,
      weights: { rare: 48, epic: 42, legendary: 9.2, mythic: 0.8 },
    },
    {
      id: 'halloween', name: 'Хэллоуин', price: 2400, color: '#f59e0b',
      desc: 'Scared Cat, Mad Pumpkin, Voodoo, RIP Tombstone, Vampire Coffin.',
      filter: (g) => /halloween|pumpkin|witch|scared|skull|voodoo|tombstone|coffin|ghost|broom|myth|evil|hex|agaric|snake|moon|crystal/i.test(g.name + ' ' + g.drop),
      weights: { common: 4, uncommon: 14, rare: 38, epic: 34, legendary: 9, mythic: 1 },
    },
    {
      id: 'durov_snoop', name: 'Дуров & Snoop', price: 5500, color: '#e5b84b',
      desc: 'Durov’s Cap, Glasses, Figurine, Resistance Dog, Snoop Dogg.',
      filter: (g) => /durov|resistance|snoop|westside|low|swag|cigar|briefcase|sneaker|shirt|khabib|ufc|telegram/i.test(g.name + ' ' + g.drop),
      weights: { uncommon: 6, rare: 26, epic: 42, legendary: 21, mythic: 5 },
    },
    {
      id: 'elite', name: 'Элитные NFT', price: 14000, color: '#c084fc',
      desc: 'Heart Locket, Heroic Helmet, Precious Peach, Perfume Bottle.',
      filter: (g) => g.floor >= 4000,
      weights: { epic: 56, legendary: 35, mythic: 9 },
    },
    {
      id: 'pepe_vault', name: 'Сейф Pepe & Cups', price: 32000, color: '#f05a7e',
      desc: 'Шанс на Plush Pepe, Intelligence Cup (28 шт.) и Algorithm Cup.',
      filter: (g) => g.floor >= 10000,
      weights: { epic: 26, legendary: 52, mythic: 22 },
    },
  ];
  CASES.forEach((c) => {
    c.pool = CATALOG.filter(c.filter);
    if (c.pool.length < 4) c.pool = CATALOG.slice();
    c.chase = [...c.pool].sort((a, b) => b.floor - a.floor).slice(0, 3);
  });

  // 54-segment X-Wheel definition (25x2, 16x3, 7x5, 3x10, 2x20, 1x50 => 54)
  const XW_TIERS = [
    { mult: 2, count: 25, color: '#3b4252', label: '×2' },
    { mult: 3, count: 16, color: '#29a9eb', label: '×3' },
    { mult: 5, count: 7, color: '#a777e3', label: '×5' },
    { mult: 10, count: 3, color: '#e5b84b', label: '×10' },
    { mult: 20, count: 2, color: '#30d158', label: '×20' },
    { mult: 50, count: 1, color: '#f05a7e', label: '×50' },
  ];
  const XW_RING = (() => {
    // Interleave evenly so colors look like a real wheel
    const out = new Array(54).fill(null);
    out[0] = XW_TIERS[5]; // 1x 50
    out[18] = XW_TIERS[4]; out[36] = XW_TIERS[4]; // 2x 20
    out[9] = XW_TIERS[3]; out[27] = XW_TIERS[3]; out[45] = XW_TIERS[3]; // 3x 10
    const m5pos = [4, 13, 22, 31, 40, 48, 52];
    m5pos.forEach((p) => { out[p] = XW_TIERS[2]; });
    let c3 = 16;
    for (let i = 1; i < 54 && c3 > 0; i++) {
      if (!out[i] && i % 2 === 1) { out[i] = XW_TIERS[1]; c3--; }
    }
    for (let i = 0; i < 54; i++) {
      if (!out[i]) out[i] = c3 > 0 ? (c3--, XW_TIERS[1]) : XW_TIERS[0];
    }
    return out;
  })();

  const ACHIEVEMENTS = [
    { id: 'first_spin', ic: '01', t: 'Первый спин', d: 'Открой любой кейс', reward: 150, ok: (s) => s.stats.casesOpened >= 1 },
    { id: 'cases_25', ic: '25', t: 'Серия открытий', d: 'Открой 25 кейсов', reward: 600, ok: (s) => s.stats.casesOpened >= 25 },
    { id: 'cases_100', ic: '100', t: 'Профи кейсов', d: 'Открой 100 кейсов', reward: 2500, ok: (s) => s.stats.casesOpened >= 100 },
    { id: 'first_nft', ic: 'NFT', t: 'Первая NFT', d: 'Выбей коллекционный подарок', reward: 300, ok: (s) => s.stats.nftsDropped >= 1 },
    { id: 'legendary', ic: 'L', t: 'Legendary', d: 'Получи предмет Legendary', reward: 1500, ok: (s) => s.stats.bestRarity >= 4 },
    { id: 'mythic', ic: 'M', t: 'Mythic', d: 'Получи предмет Mythic', reward: 5000, ok: (s) => s.stats.bestRarity >= 5 },
    { id: 'pepe', ic: 'PP', t: 'Plush Pepe', d: 'Владей Plush Pepe', reward: 10000, ok: (s) => s.discovered.includes('plushpepe') },
    { id: 'upg_win', ic: 'UP', t: 'Точный апгрейд', d: 'Выиграй в Апгрейдере', reward: 400, ok: (s) => s.stats.upgradesWon >= 1 },
    { id: 'jp_win', ic: 'JP', t: 'Король банка', d: 'Выиграй PvP-банк в Рулетке', reward: 1200, ok: (s) => s.stats.jackpotsWon >= 1 },
    { id: 'xw_win', ic: 'XW', t: 'Колесо удачи', d: 'Выиграй ×5+ на X-Колесе', reward: 900, ok: (s) => s.stats.bestXWheel >= 5 },
    { id: 'crash_5x', ic: '5X', t: 'Выдержка', d: 'Забери в Краше от 5.00×', reward: 800, ok: (s) => s.stats.bestCrash >= 5 },
    { id: 'craft_1', ic: 'CR', t: 'Контракт', d: 'Скрафти подарок', reward: 350, ok: (s) => s.stats.crafts >= 1 },
    { id: 'codex_25', ic: '25%', t: 'Коллекционер', d: 'Открой 25 уникальных подарков', reward: 1200, ok: (s) => s.discovered.length >= 25 },
    { id: 'codex_100', ic: '100', t: 'Архиватор TG', d: 'Открой 100 уникальных подарков', reward: 12000, ok: (s) => s.discovered.length >= 100 },
  ];

  // =========================================================================
  // STATE & SAVES
  // =========================================================================
  let activeSlot = 1;
  try {
    activeSlot = Math.max(1, Math.min(3, parseInt(localStorage.getItem(ACTIVE_SLOT_KEY) || '1', 10) || 1));
  } catch (_) {}

  function freshState(slotNum) {
    return {
      v: 2,
      name: 'Слот ' + slotNum,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      stars: 3000,
      ton: 0,
      xp: 0,
      inventory: [],
      discovered: [],
      achievements: [],
      dailyStreak: 0,
      lastDailyAt: 0,
      muted: false,
      crashHistory: [1.44, 2.91, 1.09, 4.65, 1.72, 11.2, 1.24, 2.08, 3.12],
      upgHistory: [],
      jpHistory: [],
      xwHistory: [2, 3, 2, 5, 2, 2, 10, 3, 2, 3],
      netHistory: [3000],
      stats: {
        casesOpened: 0, nftsDropped: 0, upgradesWon: 0, upgradesLost: 0,
        jackpotsWon: 0, bestXWheel: 0, crafts: 0, minesWon: 0, crashWins: 0,
        bestCrash: 1.0, biggestWin: 0, totalWagered: 0, totalWon: 0, bestRarity: 0,
      },
    };
  }

  function loadSlot(slot) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slot) || localStorage.getItem('giftdrop_tg_slot_' + slot);
      if (!raw) return freshState(slot);
      const p = JSON.parse(raw);
      const base = freshState(slot);
      return Object.assign(base, p, { stats: Object.assign(base.stats, p.stats || {}) });
    } catch (_) {
      return freshState(slot);
    }
  }

  function netWorth() {
    return Math.round(state.stars + state.ton * TON_RATE + state.inventory.reduce((a, b) => a + b.price, 0));
  }

  function recordNet() {
    const nw = netWorth();
    if (!state.netHistory) state.netHistory = [nw];
    const last = state.netHistory[state.netHistory.length - 1];
    if (Math.abs(nw - last) > 1 || state.netHistory.length < 2) {
      state.netHistory.push(nw);
      if (state.netHistory.length > 60) state.netHistory.shift();
    }
  }

  function saveState() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(SAVE_PREFIX + activeSlot, JSON.stringify(state));
      localStorage.setItem(ACTIVE_SLOT_KEY, String(activeSlot));
    } catch (_) {}
  }

  let state = loadSlot(activeSlot);

  // Runtime UI state
  let currentView = 'cases';
  let activeCaseId = 'starter';
  let multiCount = 1;
  let fastMode = false;
  let autoCaseTimer = null;
  let spinningCase = false;

  // Upgrader 2.0 state
  let upgStakeUids = new Set();
  let upgTargetGid = null;
  let upgZone = 'top'; // 'top' | 'bottom' | 'random'
  let upgAngle = 0;
  let upgSpinning = false;
  let upgLastRollStart = 0;

  // Roulette state
  let rMode = 'jackpot'; // 'jackpot' | 'xwheel'
  let jpSelectedUids = new Set();
  let jpBots = [];
  let jpWheelAngle = 0;
  let jpSpinning = false;
  let xwBets = {}; // { '2': 100, ... }
  let xwAngle = 0;
  let xwSpinning = false;

  // Crash state
  let crashRunning = false, crashBetAmt = 0, crashPoint = 1, crashCurMult = 1, crashStartT = 0, crashAuto = 2, crashRAF = null;
  let crashBots = [];

  // Mines state
  let minesActive = false, minesBetAmt = 0, minesTotal = 5, minesSet = new Set(), minesRev = new Set();

  // Craft state
  let ctUids = new Set();

  // =========================================================================
  // UTILITIES, AUDIO, CONFETTI, TILT
  // =========================================================================
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
  const fmtTon = (n) => Number(n).toFixed(2);
  const rand = (a, b) => a + Math.random() * (b - a);
  const uid = () => 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function weightedPick(arr, fn) {
    let total = 0;
    for (const x of arr) total += fn(x);
    let r = Math.random() * total;
    for (const x of arr) { r -= fn(x); if (r <= 0) return x; }
    return arr[arr.length - 1];
  }

  let audioCtx = null;
  function getAudio() {
    if (state.muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  function tickSound(freq, vol) {
    const ctx = getAudio(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq || 780, ctx.currentTime);
    g.gain.setValueAtTime(vol || 0.025, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.026);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.028);
  }
  function fanfare(level) {
    const seq = level >= 5 ? [523, 659, 784, 1046, 1318] : level >= 4 ? [440, 554, 659, 880] : level >= 3 ? [392, 494, 587] : [330, 440];
    seq.forEach((f, i) => setTimeout(() => {
      const ctx = getAudio(); if (!ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f, ctx.currentTime);
      g.gain.setValueAtTime(0.06, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.29);
    }, i * 75));
  }
  function bustSound() {
    const ctx = getAudio(); if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(170, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.35);
    g.gain.setValueAtTime(0.07, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.38);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.4);
  }

  // Confetti
  const cf = { list: [], raf: null };
  function burst(n, cols) {
    const cv = $('confettiCanvas');
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    const pal = cols || ['#e5b84b', '#f05a7e', '#29a9eb', '#30d158', '#a777e3'];
    for (let i = 0; i < (n || 80); i++) {
      cf.list.push({
        x: cv.width * 0.5 + rand(-140, 140), y: cv.height * 0.34,
        vx: rand(-10, 10), vy: rand(-15, -4), g: 0.34,
        s: rand(4, 9), r: rand(0, 6.28), vr: rand(-0.22, 0.22),
        c: pal[i % pal.length], life: 1,
      });
    }
    if (!cf.raf) tickCf();
  }
  function tickCf() {
    const cv = $('confettiCanvas'), ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    cf.list = cf.list.filter((p) => p.life > 0 && p.y < cv.height + 30);
    for (const p of cf.list) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.r += p.vr; p.life -= 0.012;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6);
      ctx.restore();
    }
    cf.raf = cf.list.length ? requestAnimationFrame(tickCf) : (ctx.clearRect(0, 0, cv.width, cv.height), null);
  }

  function toast(msg, borderCol) {
    const el = document.createElement('div');
    el.className = 'toast';
    if (borderCol) el.style.borderColor = borderCol;
    el.textContent = msg;
    $('toastBox').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2700);
  }

  function showModal(title, bodyHtml, actions) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    const box = $('modalActions'); box.innerHTML = '';
    (actions || [{ label: 'Ок', cls: 'btn-primary' }]).forEach((a) => {
      const b = document.createElement('button');
      b.className = 'btn btn-sm ' + (a.cls || '');
      b.textContent = a.label;
      b.addEventListener('click', () => { if (a.onClick) a.onClick(); if (!a.keepOpen) closeModal(); });
      box.appendChild(b);
    });
    $('modalBg').classList.remove('hidden');
  }
  const closeModal = () => $('modalBg').classList.add('hidden');

  // Subtle 3D hover tilt binding
  function attachTilt(root) {
    root.querySelectorAll('.g-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(520px) rotateY(${(x * 9).toFixed(1)}deg) rotateX(${(-y * 9).toFixed(1)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // Gift generator with REAL Telegram models (7,925!) & REAL backdrops (80!)
  function rollGift(base) {
    const isNft = base.type === 'nft';
    let model = null, modelPct = null, backdrop = null, bg = '#151a24', bgCenter = '#232836', bgEdge = '#0e1015';
    let patIdx = 0, mint = null, mult = 1, img = base.img || null;
    if (isNft) {
      const mList = base.tgName && TG_MODELS[base.tgName];
      if (mList && mList.length) {
        const picked = weightedPick(mList, (x) => Math.max(1, x[1] || 15));
        model = picked[0];
        const permille = picked[1] || 15;
        modelPct = permille / 10; // % rarity from Telegram
        img = modelImgUrl(base.tgName, model);
        // Real rarity-driven price multiplier!
        const mMult = permille <= 4 ? 3.2 : permille <= 6 ? 2.4 : permille <= 10 ? 1.85 : permille <= 15 ? 1.4 : permille <= 22 ? 1.15 : 1.0;
        mult *= mMult;
      } else {
        const m = weightedPick(MODELS, (x) => x.w);
        model = m.name;
        mult *= m.mult;
      }
      if (TG_BACKDROPS.length) {
        const bd = TG_BACKDROPS[Math.floor(Math.random() * TG_BACKDROPS.length)];
        backdrop = bd[0]; bgCenter = bd[1]; bgEdge = bd[2]; bg = bd[1];
      } else {
        const b = weightedPick(BACKDROPS, (x) => x.w);
        backdrop = b.name; bg = b.bg; bgCenter = b.bg; bgEdge = '#0c0e13';
      }
      patIdx = Math.floor(Math.random() * PATTERNS.length);
      mint = 1 + Math.floor(Math.random() * Math.max(10, base.issued || 5000));
      let mb = 1;
      if (mint <= 10) mb = 2.6;
      else if (mint <= 100) mb = 1.45;
      else if ([69, 77, 111, 222, 333, 555, 666, 777, 888, 999].includes(mint)) mb = 1.55;
      mult *= mb;
    } else if (base.type === 'limited') {
      bgCenter = '#23273a'; bgEdge = '#10121b'; bg = '#1b1d28'; patIdx = 4;
    } else {
      bgCenter = '#1e2432'; bgEdge = '#0e1118'; bg = '#141820'; patIdx = 2;
    }
    return {
      uid: uid(), gid: base.id, slug: base.slug, name: base.name, emoji: base.emoji,
      tgName: base.tgName || null, img, fallbackImg: base.fallbackImg || base.img || null,
      type: base.type, rarity: base.rarity, mint, model, modelPct, backdrop, bg, bgCenter, bgEdge, patIdx,
      price: Math.max(10, Math.round(base.floor * mult)),
      pinned: false, acquiredAt: Date.now(),
    };
  }

  function grant(inst) {
    state.inventory.unshift(inst);
    if (!state.discovered.includes(inst.slug)) state.discovered.push(inst.slug);
    if (inst.type === 'nft') state.stats.nftsDropped++;
    const ri = RARITY_ORDER[inst.rarity] || 0;
    if (ri > state.stats.bestRarity) state.stats.bestRarity = ri;
    if (inst.price > state.stats.biggestWin) state.stats.biggestWin = inst.price;
    state.stats.totalWon += inst.price;
    state.xp += 12 + ri * 18;
    recordNet();
    checkAch();
    saveState();
  }

  function checkAch() {
    let any = false;
    for (const a of ACHIEVEMENTS) {
      if (state.achievements.includes(a.id)) continue;
      if (a.ok(state)) {
        state.achievements.push(a.id);
        state.stars += a.reward;
        any = true;
        toast(`Достижение: ${a.t} (+${fmt(a.reward)} ⭐)`, '#e5b84b');
      }
    }
    if (any) saveState();
  }

  function updateHeader() {
    const lvl = Math.floor(Math.sqrt(state.xp / 80)) + 1;
    $('balStars').textContent = fmt(state.stars);
    $('balTon').textContent = fmtTon(state.ton);
    $('lvlPill').textContent = `LVL ${lvl}`;
    $('invCount').textContent = state.inventory.length;
    $('codexCount').textContent = `${state.discovered.length}/${CATALOG.length}`;
    $('soundIconOn').classList.toggle('hidden', state.muted);
    $('soundIconOff').classList.toggle('hidden', !state.muted);
    const cool = 20 * 3600 * 1000;
    $('btnDaily').classList.toggle('accent-dot', Date.now() - (state.lastDailyAt || 0) >= cool);
  }

  function cardHTML(item, opts) {
    const o = opts || {};
    const isBase = !item.uid;
    const baseRef = isBase ? item : (BY_ID.get(item.gid) || item);
    const price = isBase ? item.floor : item.price;
    const bgCenter = item.bgCenter || item.bg || (item.type === 'nft' ? '#25263a' : '#1b1f2b');
    const bgEdge = item.bgEdge || '#0e1016';
    const imgSrc = item.img || baseRef.img || null;
    const imgFb = item.fallbackImg || baseRef.fallbackImg || baseRef.img || null;
    const patIdx = item.patIdx !== undefined ? item.patIdx : ((item.slug || '').length % PATTERNS.length);
    const sub = isBase
      ? (item.modelCount ? `${item.modelCount} мод. · ${item.issued ? fmt(item.issued) + ' шт.' : item.drop}` : (item.issued ? `Тираж ${fmt(item.issued)}` : (item.drop === 'regular' ? 'Обычный' : item.drop)))
      : (item.model ? `${item.model} · ${item.backdrop}` : (item.type === 'limited' ? 'Лимитированный' : 'Обычный'));
    return `
      <div class="g-card rar-${item.rarity} ${o.selected ? 'selected' : ''} ${o.locked ? 'locked' : ''}" ${o.attr || ''}>
        <div class="g-stage pat-${patIdx}" style="background-color:${bgEdge};--bd:${bgCenter};box-shadow:inset 0 0 42px ${bgEdge};">
          <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%, ${bgCenter}cc 0%, ${bgEdge}ee 100%);opacity:0.9;z-index:0;"></div>
          ${item.mint ? `<span class="g-mint">#${item.mint}</span>` : ''}
          ${item.modelPct ? `<span class="g-rarity-pct">${item.modelPct.toFixed(1)}%</span>` : ''}
          ${item.pinned ? `<span class="g-pin-ico"><svg class="ico ico-sm" viewBox="0 0 24 24" style="width:12px;height:12px"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>` : ''}
          ${safeImgTag(imgSrc, imgFb, item.emoji, 'g-pic', item.name)}
          <span class="g-type">${item.type === 'nft' ? 'NFT' : item.type === 'limited' ? 'LIM' : 'REG'}</span>
        </div>
        <div class="g-name" title="${item.name}">${item.name}</div>
        <div class="g-sub" title="${sub}">${sub}</div>
        <div class="g-foot">
          <span class="rar-tag"><i></i>${RARITY_LABEL[item.rarity]}</span>
          <span class="g-price">${fmt(price)} ⭐</span>
        </div>
        ${o.actions || ''}
      </div>
    `;
  }

  // Live ticker (local simulation)
  function pushTicker(handle, base, price, customImg) {
    const tr = $('liveTicker');
    const el = document.createElement('div');
    el.className = `tick-chip rar-${base.rarity}`;
    el.innerHTML = `<i class="dot-r"></i><span class="u">${handle}</span>${safeImgTag(customImg || base.img, base.fallbackImg, base.emoji, 't-pic', base.name)}<span class="n">${base.name}</span><span class="p">${fmt(price)}⭐</span>`;
    el.addEventListener('click', () => openGiftModal(base.id));
    tr.prepend(el);
    while (tr.children.length > 14) tr.lastChild.remove();
  }
  function seedTicker() {
    for (let i = 0; i < 8; i++) {
      const g = CATALOG[Math.floor(Math.random() * CATALOG.length)];
      pushTicker(BOT_HANDLES[i % BOT_HANDLES.length], g, g.floor);
    }
    setInterval(() => {
      const hi = Math.random() < 0.35 ? CATALOG.filter((x) => RARITY_ORDER[x.rarity] >= 3) : CATALOG;
      const g = hi[Math.floor(Math.random() * hi.length)];
      pushTicker(BOT_HANDLES[Math.floor(Math.random() * BOT_HANDLES.length)], g, g.floor);
    }, 3800);
  }

  // =========================================================================
  // 1. CASES 2.0
  // =========================================================================
  const getCase = () => CASES.find((c) => c.id === activeCaseId) || CASES[0];
  function rollFromCase(cs) {
    const allowed = Object.entries(cs.weights).filter(([r]) => cs.pool.some((g) => g.rarity === r));
    const [rar] = weightedPick(allowed, (x) => x[1]);
    const list = cs.pool.filter((g) => g.rarity === rar);
    return list[Math.floor(Math.random() * list.length)];
  }
  function estimateCaseRTP(cs) {
    const totalW = Object.values(cs.weights).reduce((a, b) => a + b, 0);
    let ev = 0;
    for (const [rar, w] of Object.entries(cs.weights)) {
      const sub = cs.pool.filter((g) => g.rarity === rar);
      if (!sub.length) continue;
      const avg = sub.reduce((a, b) => a + b.floor, 0) / sub.length;
      ev += (w / totalW) * avg * (sub[0].type === 'nft' ? 1.15 : 1.0);
    }
    return Math.round((ev / cs.price) * 100);
  }

  function renderCases() {
    const cg = $('casesGrid');
    cg.innerHTML = CASES.map((c) => {
      const ch = c.chase;
      return `
        <div class="case-tile ${c.id === activeCaseId ? 'active' : ''}" style="--case-col:${c.color}" data-cid="${c.id}">
          <div class="case-stage">
            <div class="chase">
              ${ch[1] ? safeImgTag(ch[1].img, ch[1].fallbackImg, ch[1].emoji, 'g-img side', ch[1].name) : ''}
              ${safeImgTag(ch[0].img, ch[0].fallbackImg, ch[0].emoji, 'g-img mid', ch[0].name)}
              ${ch[2] ? safeImgTag(ch[2].img, ch[2].fallbackImg, ch[2].emoji, 'g-img side', ch[2].name) : ''}
            </div>
          </div>
          <div class="case-meta">
            <div class="case-name">${c.name}</div>
            <div class="case-sub">${c.desc}</div>
          </div>
          <div class="case-foot">
            <span class="case-price">${fmt(c.price)} ⭐</span>
            <span class="case-count">${c.pool.length} предм.</span>
          </div>
        </div>`;
    }).join('');
    cg.querySelectorAll('.case-tile').forEach((el) => {
      el.addEventListener('click', () => { if (!spinningCase) { activeCaseId = el.dataset.cid; renderCases(); } });
    });

    const cs = getCase();
    $('activeCaseTitle').textContent = cs.name;
    $('activeCaseDesc').textContent = cs.desc;
    const totalW = Object.values(cs.weights).reduce((a, b) => a + b, 0);
    $('activeCaseOdds').innerHTML = Object.entries(cs.weights).map(([r, w]) =>
      `<span class="odd-item rar-${r}"><i></i>${RARITY_LABEL[r]} ${((w / totalW) * 100).toFixed(1)}%</span>`
    ).join('');
    $('activeCaseRTP').textContent = `В пуле: ${cs.pool.length} · Топ дроп: ${cs.chase[0].name} (${fmt(cs.chase[0].floor)} ⭐)`;
    $('btnOpenCase').textContent = `Открыть ${multiCount > 1 ? '×' + multiCount + ' ' : ''}за ${fmt(cs.price * multiCount)} ⭐`;

    // Idle tracks
    const stack = $('rouletteStack'); stack.innerHTML = '';
    for (let i = 0; i < multiCount; i++) {
      const rail = document.createElement('div');
      rail.className = 'roulette-rail';
      rail.innerHTML = `<div class="rail-marker"></div><div class="rail-track">${
        Array.from({ length: 18 }, () => {
          const g = cs.pool[Math.floor(Math.random() * cs.pool.length)];
          return `<div class="rail-card rar-${g.rarity}">${safeImgTag(g.img, g.fallbackImg, g.emoji, 'g-pic', g.name)}<span class="nm">${g.name}</span><span class="pr">${fmt(g.floor)} ⭐</span></div>`;
        }).join('')
      }</div>`;
      stack.appendChild(rail);
    }

    const sorted = [...cs.pool].sort((a, b) => b.floor - a.floor);
    $('caseContentsCount').textContent = `${sorted.length} подарков`;
    const grid = $('caseContentsGrid');
    grid.innerHTML = sorted.slice(0, 48).map((g) => cardHTML(g, { attr: `data-gid="${g.id}"` })).join('');
    grid.querySelectorAll('[data-gid]').forEach((el) => el.addEventListener('click', () => openGiftModal(el.dataset.gid)));
    attachTilt(grid);
  }

  function spinCase(onDoneAuto) {
    if (spinningCase) return;
    const cs = getCase();
    const cost = cs.price * multiCount;
    if (state.stars < cost) {
      toast('Недостаточно ⭐ — нажми «+» в шапке или продай подарки.', '#ff453a');
      stopAutoCase();
      return;
    }
    spinningCase = true;
    state.stars -= cost;
    state.stats.totalWagered += cost;
    state.stats.casesOpened += multiCount;
    updateHeader();
    $('btnOpenCase').disabled = true;

    const wins = [];
    const winIdx = 42, totalCards = 52, step = 120;
    const stack = $('rouletteStack'); stack.innerHTML = '';

    for (let i = 0; i < multiCount; i++) {
      const inst = rollGift(rollFromCase(cs));
      wins.push(inst);
      const rail = document.createElement('div'); rail.className = 'roulette-rail';
      const marker = document.createElement('div'); marker.className = 'rail-marker';
      const track = document.createElement('div'); track.className = 'rail-track';
      let html = '';
      for (let k = 0; k < totalCards; k++) {
        const g = k === winIdx ? inst : rollFromCase(cs);
        html += `<div class="rail-card rar-${g.rarity}">${safeImgTag(g.img, g.fallbackImg, g.emoji, 'g-pic', g.name)}<span class="nm">${g.name}</span><span class="pr">${fmt(k === winIdx ? inst.price : g.floor)} ⭐</span></div>`;
      }
      track.innerHTML = html;
      rail.appendChild(marker); rail.appendChild(track); stack.appendChild(rail);

      const railW = rail.getBoundingClientRect().width || 720;
      const jitter = rand(-36, 36);
      const targetX = -(12 + winIdx * step + 56 - railW * 0.5 + jitter);
      if (fastMode || onDoneAuto) {
        track.style.transform = `translate3d(${targetX}px,0,0)`;
      } else {
        const dur = 4100 + i * 280;
        const t0 = performance.now();
        let lastIdx = -1;
        function anim(now) {
          const p = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - p, 4.3);
          const x = targetX * ease;
          track.style.transform = `translate3d(${x}px,0,0)`;
          if (i === 0) {
            const idx = Math.floor((-x + railW * 0.5 - 12) / step);
            if (idx !== lastIdx) { lastIdx = idx; tickSound(520 + (1 - p) * 280, 0.025); }
          }
          if (p < 1) requestAnimationFrame(anim);
        }
        requestAnimationFrame(anim);
      }
    }

    setTimeout(() => {
      wins.forEach((w) => { grant(w); pushTicker('Ты', BY_ID.get(w.gid) || w, w.price, w.img); });
      spinningCase = false;
      $('btnOpenCase').disabled = false;
      updateHeader();
      const maxR = Math.max(...wins.map((w) => RARITY_ORDER[w.rarity] || 0));
      const sum = wins.reduce((a, b) => a + b.price, 0);
      if (onDoneAuto) {
        toast(`Авто: +${wins.map((w) => w.name).join(', ')} (${fmt(sum)} ⭐)`);
        if (maxR >= 4) { fanfare(maxR); burst(100); stopAutoCase(); }
        onDoneAuto();
        return;
      }
      fanfare(maxR);
      if (maxR >= 3) burst(maxR >= 5 ? 160 : maxR >= 4 ? 110 : 55);
      showModal(
        maxR >= 5 ? 'Mythic дроп' : maxR >= 4 ? 'Legendary дроп' : 'Выпавшие подарки',
        `<div class="modal-wins">${wins.map((w) => cardHTML(w)).join('')}</div>
         <div class="card-sub mono" style="text-align:center;">Ценность: <b style="color:var(--gold)">${fmt(sum)} ⭐</b> · Ставка: ${fmt(cost)} ⭐</div>`,
        [
          {
            label: `В Апгрейд`, cls: 'btn-ghost',
            onClick: () => { upgStakeUids = new Set([wins[0].uid]); switchView('upgrader'); },
          },
          {
            label: `Продать (+${fmt(sum)} ⭐)`, cls: 'btn-danger',
            onClick: () => {
              const ids = new Set(wins.map((w) => w.uid));
              state.inventory = state.inventory.filter((x) => !ids.has(x.uid));
              state.stars += sum; recordNet(); saveState(); updateHeader();
              toast(`Продано за ${fmt(sum)} ⭐`);
            },
          },
          { label: 'Оставить', cls: 'btn-win' },
        ]
      );
    }, fastMode || onDoneAuto ? 240 : 4250 + (multiCount - 1) * 280);
  }

  function stopAutoCase() {
    if (autoCaseTimer) { clearTimeout(autoCaseTimer); autoCaseTimer = null; }
    $('btnAutoCase').textContent = 'Авто ×10';
  }
  function startAutoCase() {
    if (autoCaseTimer) { stopAutoCase(); return; }
    let left = 10;
    function next() {
      if (left <= 0) { stopAutoCase(); return; }
      $('btnAutoCase').textContent = `Стоп (${left})`;
      left--;
      spinCase(() => {
        autoCaseTimer = setTimeout(next, 320);
      });
    }
    next();
  }

  // =========================================================================
  // 2. ROULETTE (PvP Jackpot Wheel + X-Wheel)
  // =========================================================================
  function genJpBots() {
    const numBots = 3 + Math.floor(Math.random() * 3);
    const used = new Set();
    jpBots = [];
    for (let i = 0; i < numBots; i++) {
      let h; do { h = BOT_HANDLES[Math.floor(Math.random() * BOT_HANDLES.length)]; } while (used.has(h));
      used.add(h);
      const count = 1 + Math.floor(Math.random() * 2);
      const items = [];
      const myVal = getJpMyTotal();
      // Match stakes around player's range (or fun mid-tier if player hasn't picked yet)
      const target = myVal > 100 ? myVal * rand(0.4, 1.8) : rand(400, 4500);
      for (let k = 0; k < count; k++) {
        const sorted = [...CATALOG].sort((a, b) => Math.abs(a.floor - target / count) - Math.abs(b.floor - target / count));
        const pick = sorted[Math.floor(Math.random() * Math.min(18, sorted.length))];
        items.push(rollGift(pick));
      }
      jpBots.push({
        id: 'bot_' + i, handle: h, isMe: false, color: PLAYER_COLORS[(i + 1) % PLAYER_COLORS.length],
        items, stars: 0, value: items.reduce((a, b) => a + b.price, 0),
      });
    }
  }

  function getJpMyTotal() {
    const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
    let s = 0;
    for (const id of jpSelectedUids) { if (invMap.has(id)) s += invMap.get(id).price; }
    const st = Math.max(0, Math.min(state.stars, parseInt($('jpStarsIn').value || '0', 10) || 0));
    return s + st;
  }

  function getJpParticipants() {
    const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
    const myItems = [...jpSelectedUids].map((id) => invMap.get(id)).filter(Boolean);
    const myStars = Math.max(0, Math.min(state.stars, parseInt($('jpStarsIn').value || '0', 10) || 0));
    const myVal = myItems.reduce((a, b) => a + b.price, 0) + myStars;
    const list = [];
    if (myVal > 0) {
      list.push({ id: 'me', handle: 'Ты', isMe: true, color: PLAYER_COLORS[0], items: myItems, stars: myStars, value: myVal });
    }
    return list.concat(jpBots);
  }

  function drawCircleWheel(cvId, segs, angleRad, centerTop, centerBot, subOpts) {
    const cv = $(cvId); if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 360;
    if (cv.width !== size * dpr) { cv.width = size * dpr; cv.height = size * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2, cy = size / 2, R = 148, innerR = 82;

    // Outer subtle bezel ring
    ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, Math.PI * 2);
    ctx.fillStyle = '#0e1015'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();

    // Draw segments rotated by angleRad
    let cur = angleRad - Math.PI / 2;
    for (const s of segs) {
      const span = s.frac * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, cur, cur + span);
      ctx.arc(cx, cy, innerR, cur + span, cur, true);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#090a0d';
      ctx.stroke();

      if (s.label && span > 0.22) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(cur + span * 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 10.5px ' + getComputedStyle(document.body).fontFamily;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(s.label, (R + innerR) * 0.5, 0);
        ctx.restore();
      }
      cur += span;
    }

    // Outer peg dots
    const pegs = subOpts && subOpts.pegs ? subOpts.pegs : 36;
    for (let i = 0; i < pegs; i++) {
      const a = angleRad + (i / pegs) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), 1.8, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.2)';
      ctx.fill();
    }

    // Center hub
    ctx.beginPath(); ctx.arc(cx, cy, innerR - 4, 0, Math.PI * 2);
    ctx.fillStyle = '#111318'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.stroke();

    ctx.fillStyle = '#f3f4f6';
    ctx.font = '700 22px Consolas, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(centerTop || '', cx, cy - 8);
    ctx.fillStyle = '#8b92a2';
    ctx.font = '600 11px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillText(centerBot || '', cx, cy + 16);

    // Fixed top pointer needle
    ctx.fillStyle = '#e5b84b';
    ctx.beginPath();
    ctx.moveTo(cx, cy - R + 10);
    ctx.lineTo(cx - 10, cy - R - 14);
    ctx.lineTo(cx + 10, cy - R - 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#090a0d'; ctx.lineWidth = 2; ctx.stroke();
  }

  function renderRoulette() {
    $('rmode-jackpot').classList.toggle('hidden', rMode !== 'jackpot');
    $('rmode-xwheel').classList.toggle('hidden', rMode !== 'xwheel');

    if (rMode === 'jackpot') {
      if (!jpBots.length) genJpBots();
      const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
      for (const id of [...jpSelectedUids]) { if (!invMap.has(id) || invMap.get(id).pinned) jpSelectedUids.delete(id); }

      const avail = state.inventory.filter((x) => !x.pinned).sort((a, b) => b.price - a.price).slice(0, 40);
      const pk = $('jpInvPicker');
      pk.innerHTML = avail.length
        ? avail.map((it) => cardHTML(it, { selected: jpSelectedUids.has(it.uid), attr: `data-jp="${it.uid}"` })).join('')
        : '<div class="card-sub" style="grid-column:span 2;padding:12px;">Нет подарков — добавь ⭐ звёзды сверху.</div>';
      pk.querySelectorAll('[data-jp]').forEach((el) => {
        el.addEventListener('click', () => {
          if (jpSpinning) return;
          const id = el.dataset.jp;
          if (jpSelectedUids.has(id)) jpSelectedUids.delete(id);
          else if (jpSelectedUids.size < 5) jpSelectedUids.add(id);
          renderRoulette();
        });
      });

      const parts = getJpParticipants();
      const pot = parts.reduce((a, b) => a + b.value, 0);
      const me = parts.find((p) => p.isMe);
      const myPct = me && pot > 0 ? (me.value / pot) * 100 : 0;

      $('jpMyVal').textContent = `${fmt(me ? me.value : 0)} ⭐`;
      $('jpPotVal').textContent = `${fmt(pot)} ⭐`;
      $('jpMyPct').textContent = `${myPct.toFixed(1)}%`;
      $('btnJpSpin').disabled = jpSpinning || !me;

      $('jpPlayersList').innerHTML = parts.map((p) => `
        <div class="player-row ${p.isMe ? 'me' : ''}" style="--pcol:${p.color}">
          <div>
            <div class="nm">${p.handle}</div>
            <div class="gifts-mini">${p.items.map((g) => safeImgTag(g.img, g.fallbackImg, g.emoji, 'mini-pic', g.name)).join(' ')}${p.stars ? ` +${fmt(p.stars)}⭐` : ''}</div>
          </div>
          <div>
            <div class="pct">${pot > 0 ? ((p.value / pot) * 100).toFixed(1) : '0.0'}%</div>
            <div class="val">${fmt(p.value)} ⭐</div>
          </div>
        </div>
      `).join('');

      $('jpHistory').innerHTML = (state.jpHistory || []).slice(0, 10).map((h) =>
        `<span class="h-pill ${h.won ? 'hi' : 'low'}">${h.won ? 'WIN' : 'LOSE'} ${fmt(h.pot)}⭐</span>`
      ).join('');

      const segs = parts.map((p) => ({
        frac: pot > 0 ? p.value / pot : 1 / Math.max(1, parts.length),
        color: p.color,
        label: p.isMe ? 'ТЫ' : p.handle.replace('@', '').slice(0, 6),
      }));
      drawCircleWheel('jpWheelCanvas', segs, jpWheelAngle, `${fmt(pot)}`, 'БАНК ⭐', { pegs: 40 });
    } else {
      // X-Wheel mode
      const chip = Math.max(10, parseInt($('xwChip').value || '100', 10) || 100);
      $('xwBets').innerHTML = XW_TIERS.map((t) => {
        const b = xwBets[t.mult] || 0;
        return `<button class="xbet-btn ${b > 0 ? 'has-bet' : ''}" style="--xc:${t.color}" data-xm="${t.mult}">
          <span class="xm">${t.label}</span>
          <span class="xb">${b > 0 ? fmt(b) + ' ⭐' : `+${fmt(chip)}`}</span>
        </button>`;
      }).join('');
      $('xwBets').querySelectorAll('[data-xm]').forEach((b) => {
        b.addEventListener('click', () => {
          if (xwSpinning) return;
          const m = b.dataset.xm;
          const c = Math.max(10, parseInt($('xwChip').value || '100', 10) || 100);
          xwBets[m] = (xwBets[m] || 0) + c;
          tickSound(640, 0.02);
          renderRoulette();
        });
      });
      const total = Object.values(xwBets).reduce((a, b) => a + b, 0);
      $('xwTotalBet').textContent = `${fmt(total)} ⭐`;
      $('btnXwSpin').disabled = xwSpinning || total <= 0;
      $('xwHistory').innerHTML = (state.xwHistory || []).slice(0, 18).map((m) =>
        `<span class="h-pill ${m >= 10 ? 'mega' : m >= 5 ? 'hi' : m >= 3 ? '' : 'low'}">×${m}</span>`
      ).join('');
      const segs = XW_RING.map((t) => ({ frac: 1 / 54, color: t.color, label: t.mult >= 10 ? t.label : '' }));
      drawCircleWheel('xwCanvas', segs, xwAngle, `×${(state.xwHistory || [2])[0]}`, 'ПОСЛЕДНЕЕ', { pegs: 54 });
    }
  }

  function spinJackpot() {
    if (jpSpinning) return;
    const parts = getJpParticipants();
    const me = parts.find((p) => p.isMe);
    if (!me) return;
    if (state.stars < me.stars) { toast('Недостаточно ⭐!', '#ff453a'); return; }

    jpSpinning = true;
    $('btnJpSpin').disabled = true;
    const pot = parts.reduce((a, b) => a + b.value, 0);

    // Deduct player's contribution
    if (me.items.length) {
      const ids = new Set(me.items.map((x) => x.uid));
      state.inventory = state.inventory.filter((x) => !ids.has(x.uid));
    }
    state.stars -= me.stars;
    state.stats.totalWagered += me.value;
    saveState(); updateHeader();

    // Pick winner strictly by ticket share!
    const winTicket = Math.random() * pot;
    let acc = 0, winner = parts[0], winStartFrac = 0, winSpanFrac = 0;
    for (const p of parts) {
      const f = p.value / pot;
      if (winTicket >= acc && winTicket < acc + p.value) {
        winner = p; winStartFrac = acc / pot; winSpanFrac = f; break;
      }
      acc += p.value;
    }
    // Position winner slice under top pointer (-PI/2): wheelAngle + (winStart + inside)*2PI == 2PI*k
    const insideFrac = winSpanFrac * rand(0.12, 0.88);
    const targetFrac = winStartFrac + insideFrac;
    const targetAngle = Math.PI * 2 * 7 + (1 - targetFrac) * Math.PI * 2;
    const segs = parts.map((p) => ({ frac: p.value / pot, color: p.color, label: p.isMe ? 'ТЫ' : p.handle.replace('@', '').slice(0, 6) }));

    const t0 = performance.now(), dur = 4800;
    let lastPeg = -1;
    function anim(now) {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 4.4);
      jpWheelAngle = targetAngle * ease;
      const peg = Math.floor((jpWheelAngle / (Math.PI * 2)) * 40);
      if (peg !== lastPeg) { lastPeg = peg; tickSound(560 + (1 - k) * 260, 0.025); }
      drawCircleWheel('jpWheelCanvas', segs, jpWheelAngle, winner.isMe || k < 0.99 ? `${fmt(pot)}` : winner.handle.slice(0, 7), 'БАНК ⭐', { pegs: 40 });
      if (k < 1) return requestAnimationFrame(anim);

      jpSpinning = false;
      jpSelectedUids.clear();
      $('jpStarsIn').value = '0';
      state.jpHistory.unshift({ won: winner.isMe, pot });
      state.jpHistory = state.jpHistory.slice(0, 14);

      if (winner.isMe) {
        const wonGifts = parts.flatMap((p) => p.items);
        wonGifts.forEach((g) => grant(g));
        const wonStars = parts.reduce((a, b) => a + b.stars, 0);
        state.stars += wonStars;
        state.stats.jackpotsWon++;
        recordNet(); checkAch(); saveState(); updateHeader();
        fanfare(5); burst(150);
        $('jpStatus').innerHTML = `<span style="color:var(--win)">Победа! Забран весь банк ${fmt(pot)} ⭐</span>`;
        showModal('Банк твой!', `<div class="modal-wins">${wonGifts.slice(0, 9).map((g) => cardHTML(g)).join('')}</div><div class="card-sub mono" style="text-align:center;">Выигрыш: <b style="color:var(--gold)">${fmt(pot)} ⭐</b></div>`);
      } else {
        saveState(); updateHeader(); bustSound();
        $('jpStatus').innerHTML = `<span style="color:var(--loss)">Выиграл ${winner.handle} (${fmt(pot)} ⭐)</span>`;
      }
      genJpBots();
      renderRoulette();
    }
    requestAnimationFrame(anim);
  }

  function spinXWheel() {
    if (xwSpinning) return;
    const total = Object.values(xwBets).reduce((a, b) => a + b, 0);
    if (total <= 0) return;
    if (state.stars < total) { toast('Недостаточно ⭐!', '#ff453a'); return; }

    xwSpinning = true;
    $('btnXwSpin').disabled = true;
    state.stars -= total;
    state.stats.totalWagered += total;
    saveState(); updateHeader();

    const winIdx = Math.floor(Math.random() * 54);
    const tier = XW_RING[winIdx];
    const targetFrac = (winIdx + rand(0.15, 0.85)) / 54;
    const targetAngle = Math.PI * 2 * 6 + (1 - targetFrac) * Math.PI * 2;
    const segs = XW_RING.map((t) => ({ frac: 1 / 54, color: t.color, label: t.mult >= 10 ? t.label : '' }));

    const t0 = performance.now(), dur = 4200;
    let lastPeg = -1;
    function anim(now) {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 4.2);
      xwAngle = targetAngle * ease;
      const peg = Math.floor((xwAngle / (Math.PI * 2)) * 54);
      if (peg !== lastPeg) { lastPeg = peg; tickSound(600 + (1 - k) * 240, 0.022); }
      drawCircleWheel('xwCanvas', segs, xwAngle, k > 0.99 ? tier.label : '•••', 'МНОЖИТЕЛЬ', { pegs: 54 });
      if (k < 1) return requestAnimationFrame(anim);

      xwSpinning = false;
      state.xwHistory.unshift(tier.mult);
      state.xwHistory = state.xwHistory.slice(0, 20);
      const betOnHit = xwBets[tier.mult] || 0;
      const payout = betOnHit * tier.mult;
      if (payout > 0) {
        state.stars += payout;
        state.stats.totalWon += payout;
        if (tier.mult > state.stats.bestXWheel) state.stats.bestXWheel = tier.mult;
        if (payout > state.stats.biggestWin) state.stats.biggestWin = payout;
        state.xp += 10 + tier.mult * 4;
        fanfare(tier.mult >= 10 ? 5 : 3);
        if (tier.mult >= 5) burst(110);
        $('xwStatus').innerHTML = `<span style="color:var(--win)">Выпало ×${tier.mult}! Выигрыш +${fmt(payout)} ⭐</span>`;
      } else {
        bustSound();
        $('xwStatus').innerHTML = `<span style="color:var(--loss)">Выпало ×${tier.mult} (мимо)</span>`;
      }
      xwBets = {};
      recordNet(); checkAch(); saveState(); updateHeader(); renderRoulette();
    }
    requestAnimationFrame(anim);
  }

  // =========================================================================
  // 3. UPGRADER 2.0 (Retina Dial, Multi-Stake, Flip Zone)
  // =========================================================================
  function getUpg() {
    const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
    for (const id of [...upgStakeUids]) { if (!invMap.has(id) || invMap.get(id).pinned) upgStakeUids.delete(id); }
    const stakeItems = [...upgStakeUids].map((id) => invMap.get(id));
    const extra = Math.max(0, Math.min(state.stars, parseInt($('upgExtraStars').value || '0', 10) || 0));
    const stakeTotal = stakeItems.reduce((a, b) => a + b.price, 0) + extra;
    const target = BY_ID.get(upgTargetGid) || null;
    const targetVal = target ? target.floor : 0;
    const chance = stakeTotal > 0 && targetVal > stakeTotal * 1.02 ? Math.max(1, Math.min(82, (stakeTotal / targetVal) * 94)) : 0;
    const mult = stakeTotal > 0 && targetVal > 0 ? targetVal / stakeTotal : 0;
    return { stakeItems, extra, stakeTotal, target, targetVal, chance, mult };
  }

  function drawUpgDial(angleRad, chancePct, startNorm) {
    const cv = $('upgCanvas'); if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 280;
    if (cv.width !== size * dpr) { cv.width = size * dpr; cv.height = size * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2, cy = size / 2, r = 108;

    // Outer subtle tick ring
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const major = i % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r + 18), cy + Math.sin(a) * (r + 18));
      ctx.lineTo(cx + Math.cos(a) * (r + (major ? 25 : 22)), cy + Math.sin(a) * (r + (major ? 25 : 22)));
      ctx.strokeStyle = major ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)';
      ctx.lineWidth = major ? 1.5 : 1; ctx.stroke();
    }

    // Track ring
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#1b2029';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    // Win wedge
    const span = (Math.max(0, Math.min(100, chancePct)) / 100) * Math.PI * 2;
    const sAng = startNorm * Math.PI * 2 - Math.PI / 2;
    if (span > 0) {
      ctx.strokeStyle = '#30d158';
      ctx.lineWidth = 18;
      ctx.beginPath(); ctx.arc(cx, cy, r, sAng, sAng + span); ctx.stroke();
    }

    // Inner dial face
    ctx.beginPath(); ctx.arc(cx, cy, r - 18, 0, Math.PI * 2);
    ctx.fillStyle = '#0f1217'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();

    // Center readout
    const mult = getUpg().mult;
    ctx.fillStyle = '#f3f4f6';
    ctx.font = '700 32px Consolas, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(chancePct.toFixed(1) + '%', cx, cy - 8);
    ctx.fillStyle = '#8b92a2';
    ctx.font = '600 11.5px Consolas, monospace';
    ctx.fillText(mult > 0 ? `×${mult.toFixed(2)} множитель` : 'ШАНС АПГРЕЙДА', cx, cy + 20);

    // Sweeping indicator needle
    const a = angleRad - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(a);
    ctx.fillStyle = '#e5b84b';
    ctx.beginPath();
    ctx.moveTo(0, -r - 12);
    ctx.lineTo(-7, -r + 6);
    ctx.lineTo(7, -r + 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function renderUpgrader() {
    const p = getUpg();
    if (upgZone === 'top') upgLastRollStart = 0;
    else if (upgZone === 'bottom') upgLastRollStart = 0.5 - (p.chance / 200);

    $('upgStakeTotal').textContent = `${fmt(p.stakeTotal)} ⭐`;
    $('upgTargetVal').textContent = `${fmt(p.targetVal)} ⭐`;
    $('btnSpinUpgrade').disabled = upgSpinning || p.chance <= 0;

    $('upgStakePreview').innerHTML = p.stakeItems.length
      ? (p.stakeItems.length === 1 ? cardHTML(p.stakeItems[0]) : `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">${p.stakeItems.map((it) => `<span class="tick-chip rar-${it.rarity}" style="padding:6px 10px;">${it.emoji} <b>${it.name}</b> ${fmt(it.price)}⭐</span>`).join('')}</div>`)
      : (p.extra > 0 ? `<div class="mono" style="font-size:24px;color:var(--gold);font-weight:700;">+${fmt(p.extra)} ⭐</div>` : '<div class="muted">Выбери подарки или звёзды</div>');
    $('upgTargetPreview').innerHTML = p.target ? cardHTML(p.target) : '<div class="muted">Выбери целевой подарок</div>';

    $('upgHistory').innerHTML = (state.upgHistory || []).slice(0, 12).map((h) =>
      `<span class="upg-dot ${h.won ? 'win' : 'loss'}">${h.won ? 'W' : 'L'} ${h.pct.toFixed(0)}%</span>`
    ).join('');

    drawUpgDial(upgAngle, p.chance, upgLastRollStart);

    const ip = $('upgInvPicker');
    const avail = state.inventory.filter((x) => !x.pinned).sort((a, b) => b.price - a.price).slice(0, 60);
    ip.innerHTML = avail.length
      ? avail.map((it) => cardHTML(it, { selected: upgStakeUids.has(it.uid), attr: `data-uinv="${it.uid}"` })).join('')
      : '<div class="card-sub" style="padding:12px;">Пусто — ставь ⭐ или открой кейс.</div>';
    ip.querySelectorAll('[data-uinv]').forEach((el) => {
      el.addEventListener('click', () => {
        if (upgSpinning) return;
        const id = el.dataset.uinv;
        if (upgStakeUids.has(id)) upgStakeUids.delete(id);
        else if (upgStakeUids.size < 5) upgStakeUids.add(id);
        renderUpgrader();
      });
    });

    const q = ($('upgSearch').value || '').toLowerCase().trim();
    const tp = $('upgTargetPicker');
    tp.innerHTML = CATALOG.filter((g) => !q || g.name.toLowerCase().includes(q))
      .sort((a, b) => a.floor - b.floor)
      .map((g) => cardHTML(g, { selected: g.id === upgTargetGid, attr: `data-utgt="${g.id}"` })).join('');
    tp.querySelectorAll('[data-utgt]').forEach((el) => {
      el.addEventListener('click', () => { if (!upgSpinning) { upgTargetGid = el.dataset.utgt; renderUpgrader(); } });
    });
  }

  function runUpgrade() {
    const p = getUpg();
    if (upgSpinning || p.chance <= 0) return;
    upgSpinning = true;
    $('btnSpinUpgrade').disabled = true;
    $('upgResultTxt').textContent = 'Вращение...';

    const ids = new Set(p.stakeItems.map((x) => x.uid));
    state.inventory = state.inventory.filter((x) => !ids.has(x.uid));
    state.stars -= p.extra;
    state.stats.totalWagered += p.stakeTotal;
    saveState(); updateHeader();

    const startNorm = upgZone === 'random' ? Math.random() : upgZone === 'bottom' ? 0.5 - p.chance / 200 : 0;
    upgLastRollStart = startNorm;
    const rollNorm = Math.random(); // 0..1 position where needle lands
    const rel = ((rollNorm - startNorm) % 1 + 1) % 1;
    const won = rel < p.chance / 100;
    const targetAng = Math.PI * 2 * 5 + rollNorm * Math.PI * 2;
    const t0 = performance.now(), dur = 3800;
    let lastTick = -1;

    function anim(now) {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 4.3);
      upgAngle = targetAng * ease;
      const tk = Math.floor((upgAngle / (Math.PI * 2)) * 60);
      if (tk !== lastTick) { lastTick = tk; tickSound(500 + (1 - k) * 300, 0.02); }
      drawUpgDial(upgAngle, p.chance, startNorm);
      if (k < 1) return requestAnimationFrame(anim);

      upgSpinning = false;
      upgStakeUids.clear();
      if (!state.upgHistory) state.upgHistory = [];
      state.upgHistory.unshift({ won, pct: p.chance });
      state.upgHistory = state.upgHistory.slice(0, 12);

      if (won) {
        const inst = rollGift(p.target);
        grant(inst);
        state.stats.upgradesWon++;
        saveState();
        fanfare(RARITY_ORDER[inst.rarity] || 4); burst(120);
        $('upgResultTxt').innerHTML = `<span style="color:var(--win)">Успех: ${inst.name} (${fmt(inst.price)} ⭐)</span>`;
      } else {
        state.stats.upgradesLost++;
        recordNet(); saveState(); bustSound();
        $('upgResultTxt').innerHTML = `<span style="color:var(--loss)">Мимо (${(rel * 100).toFixed(1)}% при шансе ${p.chance.toFixed(1)}%)</span>`;
      }
      updateHeader(); renderUpgrader();
    }
    requestAnimationFrame(anim);
  }

  // =========================================================================
  // 4. CRASH 2.0 (with live bot cashout markers)
  // =========================================================================
  function genCrashPoint() {
    const r = Math.random();
    if (r < 0.04) return 1.00;
    return Math.max(1.01, Math.min(120, Math.floor((0.96 / (1 - r)) * 100) / 100));
  }
  function renderCrashHist() {
    $('crashHistory').innerHTML = state.crashHistory.slice(0, 14).map((m) =>
      `<span class="h-pill ${m >= 5 ? 'mega' : m >= 2 ? 'hi' : 'low'}">${m.toFixed(2)}×</span>`
    ).join('');
  }
  function drawCrash(mult, crashed, won) {
    const cv = $('crashCanvas'); const rect = cv.getBoundingClientRect();
    if (rect.width < 20) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = rect.width * dpr; cv.height = rect.height * dpr;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width, H = rect.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle axes
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let i = 1; i < 6; i++) {
      const y = H - 30 - ((H - 60) * i) / 5;
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(W - 20, y); ctx.stroke();
    }

    const tNorm = Math.min(1, Math.log(Math.max(1, mult)) / Math.log(12));
    const ex = 32 + (W - 76) * tNorm;
    const ey = H - 30 - (H - 76) * Math.pow(tNorm, 0.78);
    const col = crashed ? '#ff453a' : won ? '#30d158' : '#29a9eb';

    const grad = ctx.createLinearGradient(0, ey, 0, H - 30);
    grad.addColorStop(0, col + '33'); grad.addColorStop(1, col + '00');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(32, H - 30);
    ctx.quadraticCurveTo(32 + (ex - 32) * 0.65, H - 30, ex, ey);
    ctx.lineTo(ex, H - 30); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(32, H - 30);
    ctx.quadraticCurveTo(32 + (ex - 32) * 0.65, H - 30, ex, ey); ctx.stroke();

    // Glowing tip dot
    ctx.beginPath(); ctx.arc(ex, ey, 6, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();

    // Popped bot cashouts
    for (const b of crashBots) {
      if (mult < b.at || b.at > crashPoint) continue;
      const bn = Math.min(1, Math.log(b.at) / Math.log(12));
      const bx = 32 + (W - 76) * bn;
      const by = H - 30 - (H - 76) * Math.pow(bn, 0.78);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = '600 9.5px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${b.name} ${b.at.toFixed(1)}×`, bx, by - 10);
    }
  }
  function startCrash() {
    if (crashRunning) return;
    const bet = Math.max(10, Math.round(parseFloat($('crashBet').value || '100') || 100));
    if (state.stars < bet) { toast('Недостаточно ⭐!', '#ff453a'); return; }
    state.stars -= bet; state.stats.totalWagered += bet; saveState(); updateHeader();
    crashBetAmt = bet; crashAuto = Math.max(0, parseFloat($('crashAuto').value || '0') || 0);
    crashPoint = genCrashPoint(); crashCurMult = 1; crashRunning = true; crashStartT = performance.now();
    crashBots = Array.from({ length: 4 }, () => ({
      name: BOT_HANDLES[Math.floor(Math.random() * BOT_HANDLES.length)].slice(0, 7),
      at: rand(1.3, 6.5),
    }));

    $('btnCrashStart').classList.add('hidden');
    $('btnCrashCashout').classList.remove('hidden');
    $('crashMult').className = 'crash-mult';
    $('crashSubLabel').textContent = 'В полёте';

    function tick(now) {
      const s = (now - crashStartT) / 1000;
      crashCurMult = Math.exp(0.115 * s * (1 + s * 0.08));
      if (crashAuto >= 1.05 && crashCurMult >= crashAuto && crashAuto <= crashPoint) { cashoutCrash(crashAuto); return; }
      if (crashCurMult >= crashPoint) {
        crashRunning = false;
        $('crashMult').textContent = crashPoint.toFixed(2) + '×';
        $('crashMult').className = 'crash-mult boom';
        $('crashSubLabel').textContent = `Срыв · −${fmt(crashBetAmt)} ⭐`;
        drawCrash(crashPoint, true, false);
        $('btnCrashStart').classList.remove('hidden');
        $('btnCrashCashout').classList.add('hidden');
        state.crashHistory.unshift(crashPoint); state.crashHistory = state.crashHistory.slice(0, 15);
        recordNet(); saveState(); renderCrashHist(); bustSound();
        return;
      }
      $('crashMult').textContent = crashCurMult.toFixed(2) + '×';
      $('btnCrashCashout').textContent = `Забрать ${fmt(crashBetAmt * crashCurMult)} ⭐`;
      drawCrash(crashCurMult, false, false);
      crashRAF = requestAnimationFrame(tick);
    }
    crashRAF = requestAnimationFrame(tick);
  }
  function cashoutCrash(forced) {
    if (!crashRunning) return;
    crashRunning = false; cancelAnimationFrame(crashRAF);
    const m = forced || crashCurMult;
    const win = Math.round(crashBetAmt * m);
    state.stars += win; state.stats.totalWon += win; state.stats.crashWins++;
    if (m > state.stats.bestCrash) state.stats.bestCrash = m;
    if (win > state.stats.biggestWin) state.stats.biggestWin = win;
    state.xp += 14 + Math.round(m * 6);
    state.crashHistory.unshift(crashPoint); state.crashHistory = state.crashHistory.slice(0, 15);
    recordNet(); checkAch(); saveState(); updateHeader(); renderCrashHist();
    $('crashMult').textContent = m.toFixed(2) + '×';
    $('crashMult').className = 'crash-mult win';
    $('crashSubLabel').textContent = `+${fmt(win)} ⭐ (срыв был на ${crashPoint.toFixed(2)}×)`;
    drawCrash(m, false, true);
    $('btnCrashStart').classList.remove('hidden');
    $('btnCrashCashout').classList.add('hidden');
    fanfare(m >= 5 ? 5 : 3); if (m >= 4) burst(90);
  }

  // =========================================================================
  // 5. MINES 2.0
  // =========================================================================
  function minesMult(rev, m) {
    if (rev <= 0) return 1;
    let p = 1;
    for (let i = 0; i < rev; i++) p *= (25 - m - i) / (25 - i);
    return Math.max(1.01, 0.96 / p);
  }
  function renderMines(showAll) {
    const g = $('minesGrid'); let html = '';
    for (let i = 0; i < 25; i++) {
      const r = minesRev.has(i), m = minesSet.has(i);
      let cls = 'm-tile', txt = '·', dis = !minesActive || r;
      if (r && !m) { cls += ' safe'; txt = '★'; }
      else if (r && m) { cls += ' boom'; txt = '×'; }
      else if (showAll && m) { cls += ' dim'; txt = '×'; dis = true; }
      else if (showAll) { cls += ' dim'; txt = '★'; dis = true; }
      html += `<button class="${cls}" data-mc-i="${i}" ${dis ? 'disabled' : ''}>${txt}</button>`;
    }
    g.innerHTML = html;
    g.querySelectorAll('[data-mc-i]').forEach((b) => b.addEventListener('click', () => hitMine(parseInt(b.dataset.mcI, 10))));
    const cur = minesMult(minesRev.size, minesTotal);
    const nxt = minesMult(minesRev.size + 1, minesTotal);
    $('minesMultCur').textContent = cur.toFixed(2) + '×';
    $('minesMultNext').textContent = minesRev.size < 25 - minesTotal ? nxt.toFixed(2) + '×' : '—';
    if (minesActive && minesRev.size > 0) $('btnMinesCashout').textContent = `Забрать ${fmt(minesBetAmt * cur)} ⭐`;
  }
  function startMines() {
    const bet = Math.max(10, Math.round(parseFloat($('minesBet').value || '100') || 100));
    const cnt = Math.max(1, Math.min(24, parseInt($('minesCount').value || '5', 10) || 5));
    if (state.stars < bet) { toast('Недостаточно ⭐!', '#ff453a'); return; }
    state.stars -= bet; state.stats.totalWagered += bet; saveState(); updateHeader();
    minesBetAmt = bet; minesTotal = cnt; minesActive = true; minesSet.clear(); minesRev.clear();
    while (minesSet.size < cnt) minesSet.add(Math.floor(Math.random() * 25));
    $('btnMinesStart').classList.add('hidden');
    $('btnMinesRandom').classList.remove('hidden');
    $('btnMinesCashout').classList.remove('hidden');
    $('btnMinesCashout').disabled = true;
    $('minesStatus').textContent = `На поле ${cnt} мин`;
    renderMines(false);
  }
  function hitMine(i) {
    if (!minesActive || minesRev.has(i)) return;
    minesRev.add(i);
    if (minesSet.has(i)) {
      minesActive = false;
      $('btnMinesStart').classList.remove('hidden');
      $('btnMinesRandom').classList.add('hidden');
      $('btnMinesCashout').classList.add('hidden');
      $('minesStatus').textContent = `Подрыв · −${fmt(minesBetAmt)} ⭐`;
      recordNet(); saveState(); bustSound(); renderMines(true); return;
    }
    tickSound(560 + minesRev.size * 50, 0.04);
    $('btnMinesCashout').disabled = false;
    if (minesRev.size >= 25 - minesTotal) { cashoutMines(); return; }
    renderMines(false);
  }
  function cashoutMines() {
    if (!minesActive || !minesRev.size) return;
    const mult = minesMult(minesRev.size, minesTotal);
    const win = Math.round(minesBetAmt * mult);
    minesActive = false; state.stars += win; state.stats.totalWon += win; state.stats.minesWon++;
    if (win > state.stats.biggestWin) state.stats.biggestWin = win;
    state.xp += 12 + minesRev.size * 5;
    recordNet(); checkAch(); saveState(); updateHeader();
    $('btnMinesStart').classList.remove('hidden');
    $('btnMinesRandom').classList.add('hidden');
    $('btnMinesCashout').classList.add('hidden');
    $('minesStatus').textContent = `+${fmt(win)} ⭐ (${mult.toFixed(2)}×)`;
    fanfare(mult >= 3 ? 4 : 2); if (mult >= 3) burst(70); renderMines(true);
  }

  // =========================================================================
  // 6. CRAFT / CONTRACTS
  // =========================================================================
  function renderContracts() {
    const map = new Map(state.inventory.map((x) => [x.uid, x]));
    for (const id of [...ctUids]) { if (!map.has(id) || map.get(id).pinned) ctUids.delete(id); }
    const sel = [...ctUids].map((id) => map.get(id));
    const sum = sel.reduce((a, b) => a + b.price, 0);
    $('ctCount').textContent = `${sel.length}/10`;
    $('ctSum').textContent = `${fmt(sum)} ⭐`;
    $('btnCtCraft').disabled = sel.length < 3;
    $('ctRangeInfo').textContent = sel.length >= 3
      ? `Диапазон результата: ${fmt(sum * 0.4)} ⭐ — ${fmt(sum * 3.6)} ⭐ (красный 35%: ×0.4–0.7 · синий 43%: ×0.7–1.25 · зелёный 18%: ×1.25–2.2 · золото 4%: ×2.2–3.6)`
      : 'Выбери от 3 до 10 незакреплённых подарков.';
    const grid = $('ctInvGrid');
    const avail = state.inventory.filter((x) => !x.pinned).sort((a, b) => a.price - b.price);
    grid.innerHTML = avail.length
      ? avail.map((it) => cardHTML(it, { selected: ctUids.has(it.uid), attr: `data-ct="${it.uid}"` })).join('')
      : '<div class="card-sub" style="padding:14px;">Инвентарь пуст.</div>';
    grid.querySelectorAll('[data-ct]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.ct;
        if (ctUids.has(id)) ctUids.delete(id); else if (ctUids.size < 10) ctUids.add(id);
        renderContracts();
      });
    });
  }
  function runContract() {
    if (ctUids.size < 3) return;
    const map = new Map(state.inventory.map((x) => [x.uid, x]));
    const used = [...ctUids].map((id) => map.get(id)).filter(Boolean);
    const sum = used.reduce((a, b) => a + b.price, 0);
    state.inventory = state.inventory.filter((x) => !ctUids.has(x.uid));
    ctUids.clear();
    const r = Math.random();
    const m = r < 0.04 ? rand(2.2, 3.6) : r < 0.22 ? rand(1.25, 2.2) : r < 0.65 ? rand(0.7, 1.25) : rand(0.4, 0.7);
    const sorted = [...CATALOG].sort((a, b) => Math.abs(a.floor - sum * m) - Math.abs(b.floor - sum * m));
    const out = rollGift(sorted[Math.floor(Math.random() * 6)]);
    grant(out); state.stats.crafts++; saveState(); updateHeader(); renderContracts();
    fanfare(RARITY_ORDER[out.rarity] || 3); if (out.price >= sum * 1.25) burst(100);
    showModal('Результат крафта', `<div class="modal-wins">${cardHTML(out)}</div><div class="card-sub mono" style="text-align:center;">${fmt(sum)} ⭐ → <b style="color:var(--gold)">${fmt(out.price)} ⭐</b></div>`);
  }

  // =========================================================================
  // 7. INVENTORY & 8. CODEX
  // =========================================================================
  function renderInventory() {
    const rf = $('invFilterRar').value, sf = $('invSort').value;
    let items = [...state.inventory];
    if (rf !== 'all') items = items.filter((x) => x.rarity === rf);
    if (sf === 'priceDesc') items.sort((a, b) => b.price - a.price);
    else if (sf === 'priceAsc') items.sort((a, b) => a.price - b.price);
    else if (sf === 'newest') items.sort((a, b) => b.acquiredAt - a.acquiredAt);
    else if (sf === 'mintAsc') items.sort((a, b) => (a.mint || 9999999) - (b.mint || 9999999));

    const sum = state.inventory.reduce((a, b) => a + b.price, 0);
    $('invSummary').textContent = `${state.inventory.length} шт. · ${fmt(sum)} ⭐ (${fmtTon(sum / TON_RATE)} TON)`;
    const grid = $('invGrid');
    grid.innerHTML = items.length
      ? items.map((it) => cardHTML(it, {
        actions: `<div class="g-acts">
          <button class="btn btn-xs btn-ghost" data-up="${it.uid}" title="В Апгрейд">UP</button>
          <button class="btn btn-xs btn-ghost" data-pin="${it.uid}">${it.pinned ? 'Откр' : 'Закр'}</button>
          <button class="btn btn-xs btn-danger" data-sell="${it.uid}" ${it.pinned ? 'disabled' : ''}>${fmt(it.price)}</button>
        </div>`,
      })).join('')
      : '<div class="card-sub" style="padding:18px;">Инвентарь пуст — открой кейсы или смени фильтр.</div>';

    grid.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation(); upgStakeUids = new Set([b.dataset.up]); switchView('upgrader');
    }));
    grid.querySelectorAll('[data-pin]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation(); const it = state.inventory.find((x) => x.uid === b.dataset.pin);
      if (it) { it.pinned = !it.pinned; saveState(); renderInventory(); }
    }));
    grid.querySelectorAll('[data-sell]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation(); const it = state.inventory.find((x) => x.uid === b.dataset.sell);
      if (!it || it.pinned) return;
      state.inventory = state.inventory.filter((x) => x.uid !== it.uid);
      state.stars += it.price; recordNet(); saveState(); updateHeader(); renderInventory();
      tickSound(840, 0.03);
    }));
    attachTilt(grid);
  }

  function renderCodex() {
    const q = ($('codexSearch').value || '').toLowerCase().trim();
    const tp = $('codexType').value, rar = $('codexRar').value, own = $('codexOwned').value, sort = $('codexSort').value;
    const disc = new Set(state.discovered);
    let list = CATALOG.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q) && !(g.drop || '').toLowerCase().includes(q)) return false;
      if (tp !== 'all' && g.type !== tp) return false;
      if (rar !== 'all' && g.rarity !== rar) return false;
      if (own === 'owned' && !disc.has(g.slug)) return false;
      if (own === 'missing' && disc.has(g.slug)) return false;
      return true;
    });
    if (sort === 'priceDesc') list.sort((a, b) => b.floor - a.floor);
    else if (sort === 'issuedAsc') list.sort((a, b) => (a.issued || 9999999) - (b.issued || 9999999));
    else list.sort((a, b) => a.name.localeCompare(b.name));

    const pct = (state.discovered.length / CATALOG.length) * 100;
    $('codexProgressText').textContent = `${state.discovered.length} / ${CATALOG.length} (${pct.toFixed(1)}%) · показано ${list.length}`;
    $('codexBar').style.width = `${pct}%`;
    const grid = $('codexGrid');
    grid.innerHTML = list.map((g) => cardHTML(g, { locked: !disc.has(g.slug), attr: `data-cgid="${g.id}"` })).join('');
    grid.querySelectorAll('[data-cgid]').forEach((el) => el.addEventListener('click', () => openGiftModal(el.dataset.cgid)));
    attachTilt(grid);
  }

  function openGiftModal(gid) {
    const g = BY_ID.get(gid); if (!g) return;
    const owned = state.inventory.filter((x) => x.slug === g.slug).length;
    const mList = g.tgName && TG_MODELS[g.tgName] ? TG_MODELS[g.tgName] : [];
    let previewModel = 'Original';
    let previewImg = g.img;
    let previewBd = TG_BACKDROPS[0] || ['Midnight', '#1d2438', '#0c0f18'];

    function renderModalInner() {
      const pct = previewModel === 'Original'
        ? ''
        : (() => { const hit = mList.find((x) => x[0] === previewModel); return hit ? ` · ${(hit[1] / 10).toFixed(1)}%` : ''; })();
      return `
        <div style="display:grid;grid-template-columns:180px 1fr;gap:16px;align-items:center;">
          <div class="g-card rar-${g.rarity}" style="cursor:default;">
            <div class="g-stage pat-0" id="modStage" style="height:152px;background:radial-gradient(circle at 50% 42%, ${previewBd[1]}, ${previewBd[2]});">
              ${safeImgTag(previewImg, g.fallbackImg, g.emoji, 'g-pic', g.name)}
              <span class="g-type">${g.type === 'nft' ? 'NFT' : g.type === 'limited' ? 'LIM' : 'REG'}</span>
            </div>
            <div class="g-name" id="modModelLbl" style="text-align:center;">${previewModel}${pct}</div>
            <div class="g-sub" id="modBdLbl" style="text-align:center;">${previewBd[0]}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;">
            <div><span class="muted">Тип:</span> <b>${g.type === 'nft' ? 'Коллекционный NFT' : g.type === 'limited' ? 'Лимитированный' : 'Обычный'}</b></div>
            <div><span class="muted">Редкость:</span> <span class="rar-tag rar-${g.rarity}"><i></i>${RARITY_LABEL[g.rarity]}</span></div>
            <div><span class="muted">Цена дропа TG:</span> <b class="mono">${fmt(g.stars)} ⭐</b></div>
            <div><span class="muted">Игровой floor:</span> <b class="mono" style="color:var(--gold)">${fmt(g.floor)} ⭐ (${fmtTon(g.floor / TON_RATE)} TON)</b></div>
            <div><span class="muted">Тираж:</span> <b class="mono">${g.issued ? fmt(g.issued) + ' шт.' : (g.supply ? fmt(g.supply) + ' шт.' : 'Безлимитный')}</b></div>
            <div><span class="muted">Сезон:</span> <b>${g.drop} · ${g.release}</b></div>
            <div><span class="muted">У тебя в инвентаре:</span> <b class="mono">${owned} шт.</b></div>
            ${mList.length ? `<div><span class="muted">Моделей в TG:</span> <b class="mono">${mList.length} шт.</b></div>` : ''}
            ${g.fragmentUrl ? `<a href="${g.fragmentUrl}" target="_blank" rel="noopener" style="color:var(--accent);font-size:12px;">Открыть коллекцию на Fragment ↗</a>` : ''}
          </div>
        </div>
        ${mList.length ? `
          <div>
            <div class="section-label" style="margin-bottom:6px;">Реальные модели из Telegram (${mList.length})</div>
            <div class="model-chips" id="modModelGrid">
              <button class="m-chip active" data-mname="Original">
                ${safeImgTag(g.img, g.fallbackImg, g.emoji, '', 'Original')}
                <span class="mn">Original</span><span class="mr">база</span>
              </button>
              ${mList.map((m) => `
                <button class="m-chip" data-mname="${m[0].replace(/"/g, '&quot;')}">
                  <img src="${modelImgUrl(g.tgName, m[0])}" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" />
                  <span class="mn">${m[0]}</span><span class="mr">${(m[1] / 10).toFixed(1)}%</span>
                </button>`).join('')}
            </div>
          </div>
          <div>
            <div class="section-label" style="margin-bottom:6px;">Официальные фоны Telegram (${TG_BACKDROPS.length})</div>
            <div class="bd-swatches" id="modBdGrid">
              ${TG_BACKDROPS.map((b, i) => `<button class="bd-sw ${i === 0 ? 'active' : ''}" data-bdi="${i}" title="${b[0]}" style="background:radial-gradient(circle, ${b[1]}, ${b[2]})"></button>`).join('')}
            </div>
          </div>
        ` : ''}`;
    }

    showModal(g.name, renderModalInner(), [
      { label: 'Поставить целью в Апгрейд', cls: 'btn-primary', onClick: () => { upgTargetGid = g.id; switchView('upgrader'); } },
      { label: 'Закрыть' },
    ]);

    const mg = $('modModelGrid');
    if (mg) {
      mg.querySelectorAll('.m-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          previewModel = btn.dataset.mname;
          previewImg = previewModel === 'Original' ? g.img : modelImgUrl(g.tgName, previewModel);
          mg.querySelectorAll('.m-chip').forEach((b) => b.classList.toggle('active', b === btn));
          const st = $('modStage');
          if (st) { const im = st.querySelector('img'); if (im) { im.dataset.fb = g.fallbackImg || ''; im.src = previewImg; } }
          const hit = mList.find((x) => x[0] === previewModel);
          const ml = $('modModelLbl');
          if (ml) ml.textContent = previewModel + (hit ? ` · ${(hit[1] / 10).toFixed(1)}%` : '');
        });
      });
    }
    const bgEl = $('modBdGrid');
    if (bgEl) {
      bgEl.querySelectorAll('.bd-sw').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = parseInt(btn.dataset.bdi, 10);
          previewBd = TG_BACKDROPS[i];
          bgEl.querySelectorAll('.bd-sw').forEach((b) => b.classList.toggle('active', b === btn));
          const st = $('modStage');
          if (st) st.style.background = `radial-gradient(circle at 50% 42%, ${previewBd[1]}, ${previewBd[2]})`;
          const bl = $('modBdLbl');
          if (bl) bl.textContent = previewBd[0];
        });
      });
    }
  }

  // =========================================================================
  // 9. PROFILE, SPARKLINE & SAVES
  // =========================================================================
  function drawSparkline() {
    const cv = $('sparkCanvas'); if (!cv) return;
    const rect = cv.getBoundingClientRect(); if (rect.width < 20) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = rect.width * dpr; cv.height = rect.height * dpr;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width, H = rect.height;
    ctx.clearRect(0, 0, W, H);
    const arr = (state.netHistory && state.netHistory.length >= 2) ? state.netHistory : [3000, netWorth()];
    const min = Math.min(...arr), max = Math.max(...arr);
    const pad = 16;
    const toX = (i) => pad + (i / (arr.length - 1)) * (W - pad * 2);
    const toY = (v) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
    const up = arr[arr.length - 1] >= arr[0];
    const col = up ? '#30d158' : '#ff453a';
    const gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, col + '33'); gr.addColorStop(1, col + '00');
    ctx.beginPath(); ctx.moveTo(toX(0), H - pad);
    arr.forEach((v, i) => ctx.lineTo(toX(i), toY(v)));
    ctx.lineTo(toX(arr.length - 1), H - pad); ctx.closePath();
    ctx.fillStyle = gr; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); arr.forEach((v, i) => (i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v))));
    ctx.stroke();
    ctx.fillStyle = '#a0a7b5'; ctx.font = '600 10.5px Consolas, monospace';
    ctx.fillText(`Пик: ${fmt(max)} ⭐`, pad, 13);
    ctx.textAlign = 'right';
    ctx.fillText(`Сейчас: ${fmt(arr[arr.length - 1])} ⭐`, W - pad, 13);
  }

  function renderProfile() {
    const s = state.stats, net = s.totalWon - s.totalWagered;
    $('statsGrid').innerHTML = [
      ['Кейсов открыто', fmt(s.casesOpened)],
      ['NFT получено', fmt(s.nftsDropped)],
      ['Крупнейший выигрыш', fmt(s.biggestWin) + ' ⭐'],
      ['Капитал', fmt(netWorth()) + ' ⭐'],
      ['Апгрейды W/L', `${s.upgradesWon} / ${s.upgradesLost}`],
      ['PvP-банки / X-Wheel', `${s.jackpotsWon} / ×${s.bestXWheel}`],
      ['Лучший Краш', s.bestCrash.toFixed(2) + '×'],
      ['Игровой профит', (net >= 0 ? '+' : '') + fmt(net) + ' ⭐'],
    ].map(([k, v]) => `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');

    $('slotsGrid').innerHTML = [1, 2, 3].map((slot) => {
      const d = slot === activeSlot ? state : loadSlot(slot);
      const exists = !!localStorage.getItem(SAVE_PREFIX + slot) || slot === activeSlot;
      const dt = exists ? new Date(d.updatedAt || Date.now()).toLocaleString('ru-RU') : 'Пустой';
      return `<div class="slot-card ${slot === activeSlot ? 'active' : ''}">
        <div class="row" style="justify-content:space-between;"><strong>Слот #${slot}</strong>${slot === activeSlot ? '<span class="rar-tag rar-uncommon"><i></i>АКТИВНЫЙ</span>' : ''}</div>
        <div class="card-sub mono">${fmt(d.stars)} ⭐ · ${fmtTon(d.ton)} TON<br>${d.inventory.length} предм. · ${d.discovered.length}/${CATALOG.length}<br>${dt}</div>
        <button class="btn btn-sm ${slot === activeSlot ? 'btn-primary' : ''}" data-slot="${slot}" ${slot === activeSlot ? 'disabled' : ''}>${slot === activeSlot ? 'Загружен' : 'Открыть'}</button>
      </div>`;
    }).join('');
    $('slotsGrid').querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => {
      saveState(); activeSlot = parseInt(b.dataset.slot, 10); state = loadSlot(activeSlot);
      saveState(); updateHeader(); renderCurrent(); toast(`Слот #${activeSlot} загружен`);
    }));

    $('achSummary').textContent = `${state.achievements.length} / ${ACHIEVEMENTS.length}`;
    $('achGrid').innerHTML = ACHIEVEMENTS.map((a) => `
      <div class="ach ${state.achievements.includes(a.id) ? 'done' : ''}">
        <div class="ic mono" style="font-size:11px;font-weight:700;color:var(--gold);">${a.ic}</div>
        <div><div class="t">${a.t}</div><div class="d">${a.d} · +${fmt(a.reward)} ⭐</div></div>
      </div>`).join('');
    drawSparkline();
  }

  // =========================================================================
  // NAV & BINDINGS
  // =========================================================================
  function switchView(v) {
    currentView = v;
    document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    document.querySelectorAll('.view').forEach((s) => s.classList.toggle('active', s.id === 'view-' + v));
    renderCurrent();
  }
  function renderCurrent() {
    if (currentView === 'cases') renderCases();
    else if (currentView === 'roulette') renderRoulette();
    else if (currentView === 'upgrader') renderUpgrader();
    else if (currentView === 'crash') { renderCrashHist(); drawCrash(crashCurMult, false, false); }
    else if (currentView === 'mines') renderMines(!minesActive && minesRev.size > 0);
    else if (currentView === 'contracts') renderContracts();
    else if (currentView === 'inventory') renderInventory();
    else if (currentView === 'codex') renderCodex();
    else if (currentView === 'profile') renderProfile();
  }

  function bindAll() {
    document.querySelectorAll('.nav-tab').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    $('btnCloseModal').addEventListener('click', closeModal);
    $('modalBg').addEventListener('click', (e) => { if (e.target === $('modalBg')) closeModal(); });
    $('btnSound').addEventListener('click', () => { state.muted = !state.muted; saveState(); updateHeader(); });

    $('btnDaily').addEventListener('click', () => {
      const now = Date.now(), cool = 20 * 3600 * 1000;
      if (now - (state.lastDailyAt || 0) < cool) {
        toast(`Следующий бонус через ~${Math.ceil((cool - (now - state.lastDailyAt)) / 3600000)} ч.`, '#e5b84b');
        return;
      }
      state.dailyStreak = now - (state.lastDailyAt || 0) < 48 * 3600 * 1000 ? (state.dailyStreak || 0) + 1 : 1;
      const rew = 500 + Math.min(7, state.dailyStreak) * 300;
      state.stars += rew; state.lastDailyAt = now; recordNet(); saveState(); updateHeader();
      fanfare(4); burst(60); toast(`Ежедневный бонус (день ${state.dailyStreak}): +${fmt(rew)} ⭐`, '#e5b84b');
    });

    $('btnFaucet').addEventListener('click', () => {
      const add = state.stars < 1000 ? 2500 : 1500;
      state.stars += add; recordNet(); saveState(); updateHeader();
      tickSound(740, 0.04); toast(`+${fmt(add)} виртуальных ⭐`, '#30d158');
    });

    // Cases
    document.querySelectorAll('#multiOpenSeg .seg-opt').forEach((b) => b.addEventListener('click', () => {
      if (spinningCase) return;
      multiCount = parseInt(b.dataset.n, 10);
      document.querySelectorAll('#multiOpenSeg .seg-opt').forEach((x) => x.classList.toggle('active', x === b));
      renderCases();
    }));
    $('btnFastToggle').addEventListener('click', (e) => {
      fastMode = !fastMode; e.target.textContent = `Турбо: ${fastMode ? 'вкл' : 'выкл'}`;
    });
    $('btnOpenCase').addEventListener('click', () => spinCase());
    $('btnAutoCase').addEventListener('click', startAutoCase);

    // Roulette
    document.querySelectorAll('#rouletteModeSeg .seg-opt').forEach((b) => b.addEventListener('click', () => {
      if (jpSpinning || xwSpinning) return;
      rMode = b.dataset.rmode;
      document.querySelectorAll('#rouletteModeSeg .seg-opt').forEach((x) => x.classList.toggle('active', x === b));
      renderRoulette();
    }));
    $('jpStarsIn').addEventListener('input', renderRoulette);
    document.querySelectorAll('[data-jps]').forEach((b) => b.addEventListener('click', () => {
      const add = parseInt(b.dataset.jps, 10);
      $('jpStarsIn').value = Math.min(Math.floor(state.stars), (parseInt($('jpStarsIn').value || '0', 10) || 0) + add);
      renderRoulette();
    }));
    $('btnJpNewRound').addEventListener('click', () => { if (!jpSpinning) { genJpBots(); renderRoulette(); } });
    $('btnJpSpin').addEventListener('click', spinJackpot);

    document.querySelectorAll('[data-xwc]').forEach((b) => b.addEventListener('click', () => { $('xwChip').value = b.dataset.xwc; renderRoulette(); }));
    $('btnXwClear').addEventListener('click', () => { if (!xwSpinning) { xwBets = {}; renderRoulette(); } });
    $('btnXwSpin').addEventListener('click', spinXWheel);

    // Upgrader
    $('upgExtraStars').addEventListener('input', renderUpgrader);
    $('btnUpgHalf').addEventListener('click', () => { $('upgExtraStars').value = Math.floor(state.stars / 2); renderUpgrader(); });
    $('btnUpgMax').addEventListener('click', () => { $('upgExtraStars').value = Math.floor(state.stars); renderUpgrader(); });
    $('btnUpgClearStake').addEventListener('click', () => { upgStakeUids.clear(); $('upgExtraStars').value = 0; renderUpgrader(); });
    $('upgSearch').addEventListener('input', renderUpgrader);
    document.querySelectorAll('#upgZoneSeg .seg-opt').forEach((b) => b.addEventListener('click', () => {
      if (upgSpinning) return;
      upgZone = b.dataset.zone;
      document.querySelectorAll('#upgZoneSeg .seg-opt').forEach((x) => x.classList.toggle('active', x === b));
      renderUpgrader();
    }));
    document.querySelectorAll('#upgQuickMults [data-m]').forEach((b) => b.addEventListener('click', () => {
      const p = getUpg(); if (p.stakeTotal <= 0) { toast('Сначала выбери ставку', '#e5b84b'); return; }
      const goal = p.stakeTotal * parseFloat(b.dataset.m);
      const best = [...CATALOG].sort((a, b) => Math.abs(a.floor - goal) - Math.abs(b.floor - goal))[0];
      if (best) { upgTargetGid = best.id; renderUpgrader(); }
    }));
    $('btnSpinUpgrade').addEventListener('click', runUpgrade);

    // Crash
    $('btnCrashStart').addEventListener('click', startCrash);
    $('btnCrashCashout').addEventListener('click', () => cashoutCrash());
    document.querySelectorAll('[data-cb]').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.cb;
      $('crashBet').value = v === 'half' ? Math.max(10, Math.floor(state.stars / 2)) : v === 'all' ? Math.max(10, Math.floor(state.stars)) : v;
    }));
    document.querySelectorAll('[data-ca]').forEach((b) => b.addEventListener('click', () => { $('crashAuto').value = b.dataset.ca; }));

    // Mines
    $('btnMinesStart').addEventListener('click', startMines);
    $('btnMinesCashout').addEventListener('click', cashoutMines);
    $('btnMinesRandom').addEventListener('click', () => {
      if (!minesActive) return;
      const free = []; for (let i = 0; i < 25; i++) if (!minesRev.has(i)) free.push(i);
      if (free.length) hitMine(free[Math.floor(Math.random() * free.length)]);
    });
    document.querySelectorAll('[data-mb]').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.mb;
      $('minesBet').value = v === 'half' ? Math.max(10, Math.floor(state.stars / 2)) : v === 'all' ? Math.max(10, Math.floor(state.stars)) : v;
    }));
    document.querySelectorAll('[data-mc]').forEach((b) => b.addEventListener('click', () => { $('minesCount').value = b.dataset.mc; }));

    // Contracts
    $('btnCtClear').addEventListener('click', () => { ctUids.clear(); renderContracts(); });
    $('btnCtCraft').addEventListener('click', runContract);

    // Inventory
    $('invFilterRar').addEventListener('change', renderInventory);
    $('invSort').addEventListener('change', renderInventory);
    $('btnSellDupes').addEventListener('click', () => {
      const seen = new Set(); let sold = 0, gain = 0; const keep = [];
      for (const it of [...state.inventory].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.price - a.price)) {
        if (it.pinned || !seen.has(it.slug)) { seen.add(it.slug); keep.push(it); } else { sold++; gain += it.price; }
      }
      if (!sold) { toast('Дубликатов нет'); return; }
      state.inventory = keep; state.stars += gain; recordNet(); saveState(); updateHeader(); renderInventory();
      toast(`Продано ${sold} дубл. (+${fmt(gain)} ⭐)`);
    });
    $('btnSellAll').addEventListener('click', () => {
      const sellable = state.inventory.filter((x) => !x.pinned);
      if (!sellable.length) { toast('Нет незакреплённых подарков'); return; }
      const gain = sellable.reduce((a, b) => a + b.price, 0);
      showModal('Продать все подарки?', `<p>Будут проданы <b>${sellable.length} шт.</b> (кроме закреплённых) на сумму <b class="mono" style="color:var(--gold)">${fmt(gain)} ⭐</b>.</p>`, [
        { label: 'Отмена' },
        { label: 'Продать', cls: 'btn-danger', onClick: () => {
          state.inventory = state.inventory.filter((x) => x.pinned); state.stars += gain;
          recordNet(); saveState(); updateHeader(); renderInventory(); toast(`+${fmt(gain)} ⭐`);
        }},
      ]);
    });

    // Codex
    ['codexSearch', 'codexType', 'codexRar', 'codexOwned', 'codexSort'].forEach((id) => {
      $(id).addEventListener(id === 'codexSearch' ? 'input' : 'change', renderCodex);
    });

    // Profile / Swap / Saves
    $('btnSwapToTon').addEventListener('click', () => {
      const s = Math.max(1, Math.floor(parseFloat($('swapAmount').value || '0') || 0));
      if (state.stars < s) { toast('Недостаточно ⭐', '#ff453a'); return; }
      state.stars -= s; state.ton += s / TON_RATE; saveState(); updateHeader(); toast(`${fmt(s)} ⭐ → ${fmtTon(s / TON_RATE)} TON`);
    });
    $('btnSwapToStars').addEventListener('click', () => {
      const t = Math.max(0.01, parseFloat($('swapAmount').value || '0') || 0);
      if (state.ton < t) { toast('Недостаточно TON', '#ff453a'); return; }
      const add = Math.floor(t * TON_RATE); state.ton -= t; state.stars += add; saveState(); updateHeader(); toast(`${fmtTon(t)} TON → ${fmt(add)} ⭐`);
    });
    $('btnExportSave').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = `giftdrop_slot${activeSlot}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      toast('Сейв выгружен в .json');
    });
    $('btnImportSaveFile').addEventListener('click', () => $('importFileInput').click());
    $('importFileInput').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const p = JSON.parse(r.result);
          if (typeof p.stars !== 'number' || !Array.isArray(p.inventory)) throw new Error();
          state = Object.assign(freshState(activeSlot), p, { stats: Object.assign(freshState(activeSlot).stats, p.stats || {}) });
          saveState(); updateHeader(); renderCurrent(); toast('Сейв импортирован', '#30d158');
        } catch (_) { toast('Некорректный файл сейва', '#ff453a'); }
      };
      r.readAsText(f); e.target.value = '';
    });
    $('btnCopySaveCode').addEventListener('click', () => {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      navigator.clipboard?.writeText(code).then(
        () => toast('Код сейва скопирован', '#30d158'),
        () => showModal('Код сейва', `<textarea class="input mono" style="width:100%;height:140px;font-size:11px;padding:8px;">${code}</textarea>`)
      );
    });
    $('btnPasteSaveCode').addEventListener('click', () => {
      showModal('Вставить код сейва', `<textarea id="pasteArea" class="input mono" style="width:100%;height:130px;font-size:11px;padding:8px;" placeholder="Код сейва..."></textarea>`, [
        { label: 'Отмена' },
        { label: 'Загрузить', cls: 'btn-primary', onClick: () => {
          try {
            const p = JSON.parse(decodeURIComponent(escape(atob($('pasteArea').value.trim()))));
            if (typeof p.stars !== 'number' || !Array.isArray(p.inventory)) throw new Error();
            state = Object.assign(freshState(activeSlot), p, { stats: Object.assign(freshState(activeSlot).stats, p.stats || {}) });
            saveState(); updateHeader(); renderCurrent(); toast('Сейв загружен', '#30d158');
          } catch (_) { toast('Ошибка в коде сейва', '#ff453a'); }
        }},
      ]);
    });
    $('btnHardReset').addEventListener('click', () => {
      showModal(`Сбросить слот #${activeSlot}?`, '<p>Весь прогресс слота будет сброшен к 3 000 ⭐.</p>', [
        { label: 'Отмена' },
        { label: 'Сбросить', cls: 'btn-danger', onClick: () => { state = freshState(activeSlot); saveState(); updateHeader(); renderCurrent(); toast('Слот сброшен'); } },
      ]);
    });

    window.addEventListener('resize', () => {
      if (currentView === 'crash') drawCrash(crashCurMult, false, false);
      if (currentView === 'profile') drawSparkline();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindAll();
    updateHeader();
    seedTicker();
    genJpBots();
    renderCases();
  });
})();
