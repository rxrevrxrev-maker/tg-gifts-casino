/* eslint-disable */
(function () {
  'use strict';

  const CATALOG = window.TG_GIFTS_CATALOG || [];
  const BY_ID = new Map(CATALOG.map((g) => [g.id, g]));
  const TON_RATE = 180; // 1 TON = 180 virtual Stars
  const SAVE_PREFIX = 'giftdrop_tg_slot_';
  const ACTIVE_SLOT_KEY = 'giftdrop_tg_active_slot';

  const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 };
  const RARITY_LABELS = {
    common: 'Common',
    uncommon: 'Uncommon',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
    mythic: 'Mythic',
  };

  // NFT Collectible random traits (authentic Telegram vibe!)
  const MODELS = [
    { name: 'Classic', mult: 1.0, w: 30 },
    { name: 'Cobalt', mult: 1.08, w: 18 },
    { name: 'Emerald', mult: 1.12, w: 14 },
    { name: 'Ruby', mult: 1.18, w: 11 },
    { name: 'Cyber', mult: 1.25, w: 8 },
    { name: 'Frost', mult: 1.28, w: 6 },
    { name: 'Sakura', mult: 1.35, w: 5 },
    { name: 'Onyx Black', mult: 1.55, w: 3.5 },
    { name: 'Royal Gold', mult: 1.85, w: 2.5 },
    { name: 'Holo Void', mult: 2.40, w: 1.2 },
    { name: 'Diamond', mult: 3.00, w: 0.8 },
  ];

  const BACKDROPS = [
    { name: 'Midnight Blue', bg: '#152542', w: 22 },
    { name: 'Slate Indigo', bg: '#1e2046', w: 18 },
    { name: 'Hunter Green', bg: '#12352c', w: 14 },
    { name: 'Crimson Velvet', bg: '#3e1626', w: 11 },
    { name: 'Royal Violet', bg: '#2d1a4e', w: 10 },
    { name: 'Amber Dusk', bg: '#442b14', w: 9 },
    { name: 'Cyber Cyan', bg: '#103747', w: 7 },
    { name: 'Obsidian', bg: '#18181b', w: 5 },
    { name: 'Aurora Gold', bg: '#4f3a12', w: 2.5 },
    { name: 'Mythic Rose', bg: '#501836', w: 1.5 },
  ];

  const SYMBOLS = ['⚡', '👑', '🔥', '❄️', '💀', '🌙', '💎', '🍀', '⭐', '🦋', '⚔️', '🎯', '🕊️', '🧿'];

  // 8 THEMED CASES covering ALL 163 real Telegram gifts!
  const CASES = [
    {
      id: 'starter',
      name: 'Стартовый бокс',
      icon: '📦',
      price: 50,
      accent: '#94a3b8',
      desc: 'Обычные и недорогие лимитки TG. Идеально для разгона.',
      filter: (g) => g.floor <= 800,
      weights: { common: 66, uncommon: 24, rare: 9, epic: 1 },
    },
    {
      id: 'classic',
      name: 'Классика Telegram',
      icon: '🎂',
      price: 220,
      accent: '#4ade80',
      desc: 'Первые сезонные дропы 2024–2025: B-Day, Desk Calendar, Cake, Lol Pop…',
      filter: (g) => g.floor >= 15 && g.floor <= 4500,
      weights: { common: 35, uncommon: 34, rare: 23, epic: 7.5, legendary: 0.5 },
    },
    {
      id: 'seasonal',
      name: 'Сезонный микс 2026',
      icon: '🎊',
      price: 600,
      accent: '#38bdf8',
      desc: 'Весь пул обычных, лимиток и NFT от Autumn-2024 до Halloween-2026.',
      filter: (g) => g.floor >= 100 && g.floor <= 16000,
      weights: { common: 12, uncommon: 26, rare: 36, epic: 22, legendary: 3.8, mythic: 0.2 },
    },
    {
      id: 'nft_pack',
      name: 'Коллекционный NFT',
      icon: '💎',
      price: 1600,
      accent: '#a855f7',
      desc: 'Только NFT-коллекции! Гарантия номера, модели, фона и символа.',
      filter: (g) => g.type === 'nft' && g.floor <= 30000,
      weights: { rare: 48, epic: 42, legendary: 9.2, mythic: 0.8 },
    },
    {
      id: 'halloween',
      name: 'Мистика и Хэллоуин',
      icon: '🎃',
      price: 2400,
      accent: '#f97316',
      desc: 'Scared Cat, Mad Pumpkin, Voodoo Doll, RIP Tombstone, Vampire Coffin…',
      filter: (g) => /halloween|pumpkin|witch|scared|skull|voodoo|tombstone|coffin|ghost|broom|myth|evil|hex|agaric|snake|moon|crystal/i.test(g.name + ' ' + g.drop),
      weights: { common: 4, uncommon: 14, rare: 38, epic: 34, legendary: 9, mythic: 1 },
    },
    {
      id: 'durov_snoop',
      name: 'Дуров & Snoop Vault',
      icon: '🕶️',
      price: 5500,
      accent: '#eab308',
      desc: 'Durov’s Cap, Glasses, Figurine, Resistance Dog, Snoop Dogg, Westside…',
      filter: (g) => /durov|resistance|snoop|westside|low|swag|cigar|briefcase|sneaker|shirt|khabib|ufc|telegram/i.test(g.name + ' ' + g.drop),
      weights: { uncommon: 6, rare: 26, epic: 42, legendary: 21, mythic: 5 },
    },
    {
      id: 'elite',
      name: 'Элитные редкости',
      icon: '👑',
      price: 14000,
      accent: '#f472b6',
      desc: 'High-tier NFT: Heart Locket, Heroic Helmet, Precious Peach, Perfume…',
      filter: (g) => g.floor >= 4000,
      weights: { epic: 56, legendary: 35, mythic: 9 },
    },
    {
      id: 'pepe_vault',
      name: 'Сейф Pepe & Cups',
      icon: '🐸',
      price: 32000,
      accent: '#fb7185',
      desc: 'Ультра-хайролл кейс: шанс на Plush Pepe, Intelligence Cup (28 шт!) и др.',
      filter: (g) => g.floor >= 10000,
      weights: { epic: 26, legendary: 52, mythic: 22 },
    },
  ];

  // Fallback check so every case pool has enough items
  CASES.forEach((c) => {
    c.pool = CATALOG.filter(c.filter);
    if (c.pool.length < 4) c.pool = CATALOG.slice();
  });

  // 12 Achievements
  const ACHIEVEMENTS = [
    { id: 'first_spin', icon: '🎰', title: 'Первый спин', desc: 'Открой свой первый кейс', reward: 150, check: (s) => s.stats.casesOpened >= 1 },
    { id: 'cases_25', icon: '📦', title: 'Коллекционер кейсов', desc: 'Открой 25 кейсов', reward: 600, check: (s) => s.stats.casesOpened >= 25 },
    { id: 'cases_100', icon: '🔥', title: 'Лудоман со стажем', desc: 'Открой 100 кейсов', reward: 2500, check: (s) => s.stats.casesOpened >= 100 },
    { id: 'first_nft', icon: '💎', title: 'Первая NFT', desc: 'Выбей любой коллекционный NFT-подарок', reward: 300, check: (s) => s.stats.nftsDropped >= 1 },
    { id: 'legendary', icon: '👑', title: 'Легенда!', desc: 'Выбей Legendary подарок', reward: 1500, check: (s) => s.stats.bestRarity >= 4 },
    { id: 'mythic', icon: '🦄', title: 'МИФИК!', desc: 'Выбей Mythic подарок', reward: 5000, check: (s) => s.stats.bestRarity >= 5 },
    { id: 'pepe_owner', icon: '🐸', title: 'Лягушачий магнат', desc: 'Получи Plush Pepe в коллекцию', reward: 10000, check: (s) => s.discovered.includes('plushpepe') },
    { id: 'upg_win', icon: '⬆️', title: 'Точный расчёт', desc: 'Выиграй в Апгрейдере', reward: 400, check: (s) => s.stats.upgradesWon >= 1 },
    { id: 'crash_5x', icon: '🚀', title: 'На Луну!', desc: 'Забери в Краше от 5.00×', reward: 800, check: (s) => s.stats.bestCrash >= 5 },
    { id: 'craft_1', icon: '⚗️', title: 'Алхимик TG', desc: 'Выполни крафт / контракт', reward: 350, check: (s) => s.stats.crafts >= 1 },
    { id: 'codex_25', icon: '📖', title: '25 подарков', desc: 'Открой 25 уникальных подарков TG', reward: 1200, check: (s) => s.discovered.length >= 25 },
    { id: 'codex_100', icon: '🌟', title: 'Повелитель TG', desc: 'Открой 100 уникальных подарков TG', reward: 12000, check: (s) => s.discovered.length >= 100 },
  ];

  // =========================================================================
  // STATE & SAVE SYSTEM (3 slots + autosave + JSON + base64 code)
  // =========================================================================
  let activeSlot = 1;
  try {
    activeSlot = Math.max(1, Math.min(3, parseInt(localStorage.getItem(ACTIVE_SLOT_KEY) || '1', 10) || 1));
  } catch (_) {}

  function createFreshState(name) {
    return {
      version: 1,
      name: name || ('Слот ' + activeSlot),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      stars: 2500,
      ton: 0,
      xp: 0,
      inventory: [], // [{ uid, gid, mint, model, backdrop, bg, symbol, price, pinned, acquiredAt, mult }]
      discovered: [], // slugs discovered in codex
      achievements: [],
      dailyStreak: 0,
      lastDailyAt: 0,
      crashHistory: [1.42, 2.85, 1.07, 4.21, 1.88, 12.40, 1.15, 2.12],
      muted: false,
      stats: {
        casesOpened: 0,
        nftsDropped: 0,
        upgradesWon: 0,
        upgradesLost: 0,
        crafts: 0,
        minesWon: 0,
        crashWins: 0,
        bestCrash: 1.0,
        biggestWin: 0,
        totalWagered: 0,
        totalWon: 0,
        bestRarity: 0,
      },
    };
  }

  function loadSlot(slot) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slot);
      if (!raw) return createFreshState('Слот ' + slot);
      const parsed = JSON.parse(raw);
      return Object.assign(createFreshState('Слот ' + slot), parsed, {
        stats: Object.assign(createFreshState().stats, parsed.stats || {}),
      });
    } catch (_) {
      return createFreshState('Слот ' + slot);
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
  let multiOpenCount = 1;
  let spinningCase = false;
  let upgSelectedUid = null;
  let upgTargetGid = null;
  let upgSpinning = false;
  let upgAngle = 0;
  let craftSelectedUids = new Set();

  // Crash state
  let crashRunning = false;
  let crashBetAmt = 0;
  let crashPoint = 1.0;
  let crashCurMult = 1.0;
  let crashStartT = 0;
  let crashAutoVal = 2.0;
  let crashRAF = null;

  // Mines state
  let minesActive = false;
  let minesBetAmt = 0;
  let minesTotal = 5;
  let minesSet = new Set();
  let minesRevealed = new Set();

  // =========================================================================
  // HELPERS, AUDIO & CONFETTI
  // =========================================================================
  function $(id) { return document.getElementById(id); }
  function fmt(n) { return Math.round(n).toLocaleString('ru-RU'); }
  function fmtTon(n) { return Number(n).toFixed(2); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function uid() { return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function weightedPick(arr, weightFn) {
    let total = 0;
    for (const x of arr) total += weightFn(x);
    let r = Math.random() * total;
    for (const x of arr) {
      r -= weightFn(x);
      if (r <= 0) return x;
    }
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

  function beep(freq, dur, type, vol) {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol || 0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (dur || 0.08));
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + (dur || 0.08));
  }

  function playWinFanfare(rarIdx) {
    const base = rarIdx >= 5 ? [523, 659, 784, 1046, 1318] : rarIdx >= 4 ? [440, 554, 659, 880] : rarIdx >= 3 ? [392, 494, 587] : [330, 440];
    base.forEach((f, i) => setTimeout(() => beep(f, 0.22, 'triangle', 0.07), i * 80));
  }

  // Confetti particle burst
  const confetti = { particles: [], raf: null };
  function burstConfetti(count, colors) {
    const cv = $('confettiCanvas');
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    const palette = colors || ['#fbbf24', '#fb7185', '#38bdf8', '#c084fc', '#22c55e'];
    for (let i = 0; i < (count || 80); i++) {
      confetti.particles.push({
        x: cv.width * 0.5 + rand(-140, 140),
        y: cv.height * 0.35 + rand(-40, 40),
        vx: rand(-9, 9),
        vy: rand(-14, -4),
        g: 0.32,
        s: rand(5, 10),
        r: rand(0, 6.28),
        vr: rand(-0.2, 0.2),
        c: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
      });
    }
    if (!confetti.raf) tickConfetti();
  }
  function tickConfetti() {
    const cv = $('confettiCanvas');
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    confetti.particles = confetti.particles.filter((p) => p.life > 0 && p.y < cv.height + 30);
    for (const p of confetti.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.r += p.vr; p.life -= 0.011;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.s * 0.5, -p.s * 0.3, p.s, p.s * 0.6);
      ctx.restore();
    }
    if (confetti.particles.length > 0) confetti.raf = requestAnimationFrame(tickConfetti);
    else { confetti.raf = null; ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  function toast(msg, color) {
    const box = $('toastBox');
    const el = document.createElement('div');
    el.className = 'toast';
    if (color) el.style.borderColor = color;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2800);
  }

  function showModal(title, bodyHtml, actions) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = bodyHtml;
    const act = $('modalActions');
    act.innerHTML = '';
    (actions || [{ label: 'Ок', cls: 'btn-primary' }]).forEach((a) => {
      const b = document.createElement('button');
      b.className = 'btn ' + (a.cls || '');
      b.textContent = a.label;
      b.addEventListener('click', () => {
        if (a.onClick) a.onClick();
        if (!a.keepOpen) closeModal();
      });
      act.appendChild(b);
    });
    $('modalBackdrop').classList.remove('hidden');
  }
  function closeModal() { $('modalBackdrop').classList.add('hidden'); }

  // Roll a real gift instance (with NFT traits & mint number!)
  function rollGiftInstance(base) {
    const isNft = base.type === 'nft';
    let model = null, backdrop = null, bg = '#152542', symbol = '⭐', mint = null, mult = 1.0;

    if (isNft) {
      const m = weightedPick(MODELS, (x) => x.w);
      const b = weightedPick(BACKDROPS, (x) => x.w);
      model = m.name;
      backdrop = b.name;
      bg = b.bg;
      symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      const maxMint = Math.max(10, base.issued || 5000);
      mint = 1 + Math.floor(Math.random() * maxMint);
      let mintBonus = 1.0;
      if (mint <= 10) mintBonus = 2.6;
      else if (mint <= 100) mintBonus = 1.45;
      else if ([69, 77, 111, 222, 333, 555, 666, 777, 888, 999].includes(mint)) mintBonus = 1.6;
      mult = m.mult * mintBonus;
    } else if (base.type === 'limited') {
      bg = '#241e3c';
      symbol = '✨';
      mult = 1.0;
    } else {
      bg = '#162135';
      symbol = '💫';
    }

    const price = Math.max(10, Math.round(base.floor * mult));
    return {
      uid: uid(),
      gid: base.id,
      slug: base.slug,
      name: base.name,
      emoji: base.emoji,
      type: base.type,
      rarity: base.rarity,
      mint,
      model,
      backdrop,
      bg,
      symbol,
      price,
      pinned: false,
      acquiredAt: Date.now(),
    };
  }

  function grantItem(inst) {
    state.inventory.unshift(inst);
    if (!state.discovered.includes(inst.slug)) state.discovered.push(inst.slug);
    if (inst.type === 'nft') state.stats.nftsDropped++;
    const ri = RARITY_ORDER[inst.rarity] || 0;
    if (ri > state.stats.bestRarity) state.stats.bestRarity = ri;
    if (inst.price > state.stats.biggestWin) state.stats.biggestWin = inst.price;
    state.stats.totalWon += inst.price;
    addXP(12 + ri * 18);
    checkAchievements();
    saveState();
  }

  function addXP(amt) {
    state.xp += Math.max(1, Math.round(amt));
  }

  function getLevelInfo() {
    const lvl = Math.floor(Math.sqrt(state.xp / 80)) + 1;
    return { lvl, xp: state.xp };
  }

  function checkAchievements() {
    let unlocked = 0;
    for (const a of ACHIEVEMENTS) {
      if (state.achievements.includes(a.id)) continue;
      if (a.check(state)) {
        state.achievements.push(a.id);
        state.stars += a.reward;
        unlocked++;
        toast(`🏆 Достижение: ${a.title} (+${fmt(a.reward)} ⭐)`, '#fbbf24');
      }
    }
    if (unlocked) saveState();
  }

  function updateHeader() {
    const lv = getLevelInfo();
    $('balStars').textContent = fmt(state.stars);
    $('balTon').textContent = fmtTon(state.ton);
    $('lvlPill').textContent = `LVL ${lv.lvl} • ${fmt(lv.xp)} XP`;
    $('invCount').textContent = state.inventory.length;
    $('codexCount').textContent = `${state.discovered.length}/${CATALOG.length}`;
    $('btnSound').textContent = state.muted ? '🔇' : '🔊';
  }

  // Render helper for a gift card HTML
  function giftCardHTML(item, opts) {
    const o = opts || {};
    const isBase = !item.uid;
    const rar = item.rarity;
    const bg = item.bg || (item.type === 'nft' ? '#241c44' : item.type === 'limited' ? '#21263d' : '#141e30');
    const sym = item.symbol || (item.type === 'nft' ? '💎' : '⭐');
    const price = isBase ? item.floor : item.price;
    const traits = isBase
      ? (item.issued ? `Тираж: ${fmt(item.issued)}` : (item.drop === 'regular' ? 'Обычный подарок' : `Дроп: ${item.drop}`))
      : (item.model ? `${item.model} • ${item.backdrop}` : (item.type === 'limited' ? 'Лимитированный' : 'Обычный'));
    return `
      <div class="gift-card rar-${rar} ${o.selected ? 'selected' : ''} ${o.locked ? 'locked-out' : ''}"
           style="--bd:${bg}" ${o.dataAttr || ''}>
        <div class="gift-art">
          ${item.mint ? `<span class="gift-mint">#${item.mint}</span>` : ''}
          ${item.pinned ? `<span class="gift-pin">🔒</span>` : ''}
          <span class="sym s1">${sym}</span><span class="sym s2">${sym}</span><span class="sym s3">${sym}</span>
          <span class="em">${item.emoji}</span>
        </div>
        <div class="gift-name" title="${item.name}">${item.name}</div>
        <div class="gift-traits" title="${traits}">${traits}</div>
        <div class="gift-foot">
          <span class="rar-pill rar-${rar}">${RARITY_LABELS[rar]}</span>
          <span class="gift-price">${fmt(price)} ⭐</span>
        </div>
        ${o.actionsHtml || ''}
      </div>
    `;
  }

  // =========================================================================
  // CASES & ROULETTE
  // =========================================================================
  function getActiveCase() {
    return CASES.find((c) => c.id === activeCaseId) || CASES[0];
  }

  function rollBaseFromCase(cs) {
    const allowedRars = Object.entries(cs.weights).filter(([rar]) => cs.pool.some((g) => g.rarity === rar));
    const [rar] = weightedPick(allowedRars, (x) => x[1]);
    const subset = cs.pool.filter((g) => g.rarity === rar);
    return subset[Math.floor(Math.random() * subset.length)];
  }

  function renderCasesView() {
    const grid = $('casesGrid');
    grid.innerHTML = CASES.map((c) => `
      <div class="case-card ${c.id === activeCaseId ? 'active' : ''}" style="--accent:${c.accent}" data-cid="${c.id}">
        <div class="case-icon">${c.icon}</div>
        <div class="case-name">${c.name}</div>
        <div class="case-desc">${c.desc}</div>
        <div class="case-price">${fmt(c.price)} ⭐</div>
      </div>
    `).join('');
    grid.querySelectorAll('.case-card').forEach((el) => {
      el.addEventListener('click', () => {
        if (spinningCase) return;
        activeCaseId = el.dataset.cid;
        renderCasesView();
      });
    });

    const cs = getActiveCase();
    $('activeCaseTitle').textContent = `${cs.icon} ${cs.name}`;
    $('activeCaseDesc').textContent = cs.desc;
    const totalW = Object.values(cs.weights).reduce((a, b) => a + b, 0);
    $('activeCaseOdds').innerHTML = Object.entries(cs.weights)
      .map(([r, w]) => `<span class="odds-chip rar-${r}">${RARITY_LABELS[r]} ${((w / totalW) * 100).toFixed(1)}%</span>`)
      .join('');
    const totalCost = cs.price * multiOpenCount;
    $('btnOpenCase').textContent = `🎰 Крутить ${multiOpenCount > 1 ? '×' + multiOpenCount + ' ' : ''}за ${fmt(totalCost)} ⭐`;

    // Idle roulette strips
    const stack = $('rouletteStack');
    stack.innerHTML = '';
    for (let i = 0; i < multiOpenCount; i++) {
      const box = document.createElement('div');
      box.className = 'roulette-box';
      const needle = document.createElement('div');
      needle.className = 'roulette-needle';
      const track = document.createElement('div');
      track.className = 'roulette-track';
      track.id = 'rTrack_' + i;
      for (let k = 0; k < 18; k++) {
        const g = cs.pool[Math.floor(Math.random() * cs.pool.length)];
        track.insertAdjacentHTML('beforeend', `
          <div class="r-item rar-${g.rarity}">
            <span class="em">${g.emoji}</span>
            <span class="nm">${g.name}</span>
            <span class="pr">${fmt(g.floor)} ⭐</span>
          </div>`);
      }
      box.appendChild(needle);
      box.appendChild(track);
      stack.appendChild(box);
    }

    // Contents preview sorted by price desc
    const sorted = [...cs.pool].sort((a, b) => b.floor - a.floor);
    $('caseContentsCount').textContent = `${sorted.length} подарков в пуле`;
    $('caseContentsGrid').innerHTML = sorted
      .slice(0, 48)
      .map((g) => giftCardHTML(g, {
        dataAttr: `data-codex-gid="${g.id}"`,
      }))
      .join('');
    $('caseContentsGrid').querySelectorAll('[data-codex-gid]').forEach((el) => {
      el.addEventListener('click', () => openGiftDetailModal(el.dataset.codexGid));
    });
  }

  function spinCase() {
    if (spinningCase) return;
    const cs = getActiveCase();
    const n = multiOpenCount;
    const cost = cs.price * n;
    if (state.stars < cost) {
      toast('Недостаточно ⭐! Жми «+Звёзды» сверху или продай подарки.', '#fb7185');
      return;
    }

    spinningCase = true;
    state.stars -= cost;
    state.stats.totalWagered += cost;
    state.stats.casesOpened += n;
    updateHeader();
    $('btnOpenCase').disabled = true;

    const wins = [];
    const fast = $('chkFastOpen').checked;
    const winIdx = 38;
    const totalCards = 48;
    const itemStep = 124; // 116px card + 8px gap

    const stack = $('rouletteStack');
    stack.innerHTML = '';

    for (let i = 0; i < n; i++) {
      const base = rollBaseFromCase(cs);
      const inst = rollGiftInstance(base);
      wins.push(inst);

      const box = document.createElement('div');
      box.className = 'roulette-box';
      const needle = document.createElement('div');
      needle.className = 'roulette-needle';
      const track = document.createElement('div');
      track.className = 'roulette-track';

      let html = '';
      for (let k = 0; k < totalCards; k++) {
        const g = k === winIdx ? inst : rollBaseFromCase(cs);
        html += `<div class="r-item rar-${g.rarity}">
          <span class="em">${g.emoji}</span>
          <span class="nm">${g.name}</span>
          <span class="pr">${fmt(k === winIdx ? inst.price : g.floor)} ⭐</span>
        </div>`;
      }
      track.innerHTML = html;
      box.appendChild(needle);
      box.appendChild(track);
      stack.appendChild(box);

      if (!fast) {
        const boxW = box.getBoundingClientRect().width || 700;
        const jitter = rand(-40, 40);
        const targetX = -(12 + winIdx * itemStep + 58 - boxW * 0.5 + jitter);
        const dur = 3900 + i * 320;
        const t0 = performance.now();
        let lastTickIdx = -1;
        function anim(now) {
          const p = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - p, 4);
          const x = targetX * ease;
          track.style.transform = `translate3d(${x}px,0,0)`;
          if (i === 0) {
            const curIdx = Math.floor((-x + boxW * 0.5 - 12) / itemStep);
            if (curIdx !== lastTickIdx) {
              lastTickIdx = curIdx;
              beep(640 + Math.random() * 140, 0.028, 'sine', 0.025);
            }
          }
          if (p < 1) requestAnimationFrame(anim);
        }
        requestAnimationFrame(anim);
      } else {
        const boxW = box.getBoundingClientRect().width || 700;
        const targetX = -(12 + winIdx * itemStep + 58 - boxW * 0.5);
        track.style.transform = `translate3d(${targetX}px,0,0)`;
      }
    }

    const doneDelay = fast ? 180 : 4100 + (n - 1) * 320;
    setTimeout(() => {
      wins.forEach(grantItem);
      spinningCase = false;
      $('btnOpenCase').disabled = false;
      updateHeader();

      const maxRar = Math.max(...wins.map((w) => RARITY_ORDER[w.rarity] || 0));
      const totalVal = wins.reduce((a, b) => a + b.price, 0);
      playWinFanfare(maxRar);
      if (maxRar >= 3) burstConfetti(maxRar >= 5 ? 160 : maxRar >= 4 ? 110 : 60);

      showModal(
        maxRar >= 5 ? '🦄 МИФИЧЕСКИЙ ДРОП!' : maxRar >= 4 ? '👑 ЛЕГЕНДАРНЫЙ ДРОП!' : '🎉 Твой дроп!',
        `<div class="modal-wins">${wins.map((w) => giftCardHTML(w)).join('')}</div>
         <div class="panel-sub" style="text-align:center;font-family:var(--mono);margin-top:6px;">
           Стоимость дропа: <b style="color:var(--star)">${fmt(totalVal)} ⭐</b> (вложено ${fmt(cost)} ⭐)
         </div>`,
        [
          {
            label: `Продать всё (+${fmt(totalVal)} ⭐)`,
            cls: 'btn-danger',
            onClick: () => {
              const ids = new Set(wins.map((w) => w.uid));
              state.inventory = state.inventory.filter((x) => !ids.has(x.uid));
              state.stars += totalVal;
              saveState(); updateHeader();
              toast(`Продано за ${fmt(totalVal)} ⭐`);
            },
          },
          { label: 'Забрать в инвентарь', cls: 'btn-green' },
        ]
      );
    }, doneDelay);
  }

  // =========================================================================
  // UPGRADER
  // =========================================================================
  function getUpgradeParams() {
    const stakeItem = state.inventory.find((x) => x.uid === upgSelectedUid) || null;
    const extra = Math.max(0, Math.min(state.stars, parseInt($('upgExtraStars').value || '0', 10) || 0));
    const stakeTotal = (stakeItem ? stakeItem.price : 0) + extra;
    const targetBase = BY_ID.get(upgTargetGid) || null;
    const targetVal = targetBase ? targetBase.floor : 0;
    let chance = 0;
    if (stakeTotal > 0 && targetVal > stakeTotal * 1.02) {
      chance = Math.max(1, Math.min(82, (stakeTotal / targetVal) * 94));
    }
    return { stakeItem, extra, stakeTotal, targetBase, targetVal, chance };
  }

  function drawUpgradeWheel(angleRad, chancePct) {
    const cv = $('upgCanvas');
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const cx = W * 0.5, cy = H * 0.5, r = 98;
    ctx.clearRect(0, 0, W, H);

    // Background track
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#1d2940';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

    // Win arc (green at top starting -PI/2)
    const span = (Math.max(0, Math.min(100, chancePct)) / 100) * Math.PI * 2;
    ctx.strokeStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + span); ctx.stroke();

    // Inner circle
    ctx.fillStyle = '#0c1424';
    ctx.beginPath(); ctx.arc(cx, cy, r - 20, 0, Math.PI * 2); ctx.strokeStyle = '#263858'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();

    // Needle pointer orbiting outside ring
    const nx = cx + Math.cos(angleRad - Math.PI / 2) * (r + 2);
    const ny = cy + Math.sin(angleRad - Math.PI / 2) * (r + 2);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(nx, ny, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#080c14'; ctx.lineWidth = 2.5; ctx.stroke();

    // Center text
    ctx.fillStyle = '#eef4ff';
    ctx.font = '800 28px ' + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(chancePct.toFixed(1) + '%', cx, cy - 4);
    ctx.fillStyle = '#8ea3c2';
    ctx.font = '600 11px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillText('ШАНС', cx, cy + 20);
  }

  function renderUpgrader() {
    const p = getUpgradeParams();
    $('upgStakePreview').innerHTML = p.stakeItem
      ? giftCardHTML(p.stakeItem)
      : (p.extra > 0 ? `<div style="font-size:36px;">⭐</div><b>${fmt(p.extra)} ⭐</b>` : 'Выбери подарок или звёзды');
    $('upgTargetPreview').innerHTML = p.targetBase ? giftCardHTML(p.targetBase) : 'Выбери целевой подарок';
    $('upgStakeTotal').textContent = `${fmt(p.stakeTotal)} ⭐`;
    $('upgTargetVal').textContent = `${fmt(p.targetVal)} ⭐`;
    $('upgChance').textContent = `${p.chance.toFixed(1)}%`;
    $('btnSpinUpgrade').disabled = upgSpinning || p.chance <= 0;
    drawUpgradeWheel(upgAngle, p.chance);

    // Inv picker
    const invP = $('upgInvPicker');
    if (state.inventory.length === 0) {
      invP.innerHTML = '<div class="panel-sub" style="padding:12px;">Инвентарь пуст — можно поставить только ⭐ звёзды или открыть кейс.</div>';
    } else {
      invP.innerHTML = [...state.inventory]
        .sort((a, b) => b.price - a.price)
        .slice(0, 60)
        .map((it) => giftCardHTML(it, { selected: it.uid === upgSelectedUid, dataAttr: `data-uinv="${it.uid}"` }))
        .join('');
      invP.querySelectorAll('[data-uinv]').forEach((el) => {
        el.addEventListener('click', () => {
          if (upgSpinning) return;
          upgSelectedUid = upgSelectedUid === el.dataset.uinv ? null : el.dataset.uinv;
          renderUpgrader();
        });
      });
    }

    // Target picker
    const q = ($('upgSearch').value || '').toLowerCase().trim();
    const list = CATALOG.filter((g) => !q || g.name.toLowerCase().includes(q)).sort((a, b) => a.floor - b.floor);
    const tp = $('upgTargetPicker');
    tp.innerHTML = list.map((g) => giftCardHTML(g, { selected: g.id === upgTargetGid, dataAttr: `data-utgt="${g.id}"` })).join('');
    tp.querySelectorAll('[data-utgt]').forEach((el) => {
      el.addEventListener('click', () => {
        if (upgSpinning) return;
        upgTargetGid = el.dataset.utgt;
        renderUpgrader();
      });
    });
  }

  function runUpgrade() {
    const p = getUpgradeParams();
    if (upgSpinning || p.chance <= 0) return;
    upgSpinning = true;
    $('btnSpinUpgrade').disabled = true;
    $('upgResultTxt').textContent = 'Крутится колесо...';

    // Deduct stake immediately
    if (p.stakeItem) state.inventory = state.inventory.filter((x) => x.uid !== p.stakeItem.uid);
    state.stars -= p.extra;
    state.stats.totalWagered += p.stakeTotal;
    saveState(); updateHeader();

    const rollPct = Math.random() * 100;
    const won = rollPct < p.chance;
    const stopNorm = rollPct / 100; // 0..1 around circle
    const finalAngle = Math.PI * 2 * 5 + stopNorm * Math.PI * 2;
    const t0 = performance.now();
    const dur = 3200;

    function anim(now) {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 4);
      upgAngle = finalAngle * ease;
      drawUpgradeWheel(upgAngle, p.chance);
      if (k < 1) return requestAnimationFrame(anim);

      upgSpinning = false;
      upgSelectedUid = null;
      if (won) {
        const inst = rollGiftInstance(p.targetBase);
        grantItem(inst);
        state.stats.upgradesWon++;
        saveState();
        playWinFanfare(RARITY_ORDER[inst.rarity] || 3);
        burstConfetti(100);
        $('upgResultTxt').innerHTML = `<span style="color:var(--green)">✅ УСПЕХ! Выигран ${inst.name} (${fmt(inst.price)} ⭐)</span>`;
        toast(`Апгрейд прошёл! ${inst.emoji} ${inst.name}`, '#22c55e');
      } else {
        state.stats.upgradesLost++;
        saveState();
        beep(150, 0.35, 'sawtooth', 0.08);
        $('upgResultTxt').innerHTML = `<span style="color:var(--red)">❌ Мимо (${rollPct.toFixed(1)}% при шансе ${p.chance.toFixed(1)}%)</span>`;
        toast('Апгрейд не зашёл — повезёт в следующий раз!', '#fb7185');
      }
      updateHeader();
      renderUpgrader();
    }
    requestAnimationFrame(anim);
  }

  // =========================================================================
  // CRASH GAME
  // =========================================================================
  function genCrashPoint() {
    // Classic fair-style heavy-tail curve (~4% house edge)
    const r = Math.random();
    if (r < 0.04) return 1.00;
    return Math.max(1.01, Math.min(120, Math.floor((0.96 / (1 - r)) * 100) / 100));
  }

  function renderCrashHistory() {
    $('crashHistory').innerHTML = state.crashHistory.slice(0, 14).map((m) => {
      const cls = m >= 5 ? 'mega' : m >= 2 ? 'hi' : 'low';
      return `<span class="h-chip ${cls}">${m.toFixed(2)}×</span>`;
    }).join('');
  }

  function drawCrashCurve(mult, crashed, won) {
    const cv = $('crashCanvas');
    const rect = cv.getBoundingClientRect();
    if (rect.width < 20) return;
    cv.width = rect.width * (window.devicePixelRatio || 1);
    cv.height = rect.height * (window.devicePixelRatio || 1);
    const ctx = cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = rect.width, H = rect.height;
    ctx.clearRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = 'rgba(56,189,248,0.08)';
    for (let x = 40; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 40; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    const tNorm = Math.min(1, Math.log(Math.max(1, mult)) / Math.log(12));
    const endX = 36 + (W - 90) * tNorm;
    const endY = H - 34 - (H - 84) * Math.pow(tNorm, 0.78);

    const col = crashed ? '#fb7185' : won ? '#22c55e' : '#38bdf8';
    ctx.fillStyle = col + '22';
    ctx.beginPath();
    ctx.moveTo(36, H - 34);
    ctx.quadraticCurveTo(36 + (endX - 36) * 0.65, H - 34, endX, endY);
    ctx.lineTo(endX, H - 34);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = col;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(36, H - 34);
    ctx.quadraticCurveTo(36 + (endX - 36) * 0.65, H - 34, endX, endY);
    ctx.stroke();

    ctx.font = '28px ' + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(crashed ? '💥' : '🚀', endX, endY - 4);
  }

  function startCrash() {
    if (crashRunning) return;
    const bet = Math.max(10, Math.round(parseFloat($('crashBet').value || '100') || 100));
    if (state.stars < bet) { toast('Недостаточно ⭐ для ставки!', '#fb7185'); return; }
    state.stars -= bet;
    state.stats.totalWagered += bet;
    saveState(); updateHeader();

    crashBetAmt = bet;
    crashAutoVal = Math.max(0, parseFloat($('crashAuto').value || '0') || 0);
    crashPoint = genCrashPoint();
    crashCurMult = 1.0;
    crashRunning = true;
    crashStartT = performance.now();

    $('btnCrashStart').classList.add('hidden');
    $('btnCrashCashout').classList.remove('hidden');
    $('crashMult').className = 'crash-mult';
    $('crashStatus').textContent = 'Ракета летит! Жми «Забрать»!';

    function tick(now) {
      const elapsed = (now - crashStartT) / 1000;
      crashCurMult = Math.exp(0.115 * elapsed * (1 + elapsed * 0.08));
      if (crashAutoVal >= 1.05 && crashCurMult >= crashAutoVal && crashAutoVal <= crashPoint) {
        cashoutCrash(crashAutoVal);
        return;
      }
      if (crashCurMult >= crashPoint) {
        crashRunning = false;
        $('crashMult').textContent = crashPoint.toFixed(2) + '×';
        $('crashMult').className = 'crash-mult boom';
        drawCrashCurve(crashPoint, true, false);
        $('btnCrashStart').classList.remove('hidden');
        $('btnCrashCashout').classList.add('hidden');
        $('crashStatus').textContent = `💥 Краш на ${crashPoint.toFixed(2)}× (−${fmt(crashBetAmt)} ⭐)`;
        state.crashHistory.unshift(crashPoint);
        state.crashHistory = state.crashHistory.slice(0, 15);
        saveState(); renderCrashHistory();
        beep(110, 0.4, 'sawtooth', 0.09);
        return;
      }
      $('crashMult').textContent = crashCurMult.toFixed(2) + '×';
      $('btnCrashCashout').textContent = `💰 Забрать ${fmt(crashBetAmt * crashCurMult)} ⭐`;
      drawCrashCurve(crashCurMult, false, false);
      crashRAF = requestAnimationFrame(tick);
    }
    crashRAF = requestAnimationFrame(tick);
  }

  function cashoutCrash(forcedMult) {
    if (!crashRunning) return;
    crashRunning = false;
    cancelAnimationFrame(crashRAF);
    const m = forcedMult || crashCurMult;
    const win = Math.round(crashBetAmt * m);
    state.stars += win;
    state.stats.totalWon += win;
    state.stats.crashWins++;
    if (m > state.stats.bestCrash) state.stats.bestCrash = m;
    if (win > state.stats.biggestWin) state.stats.biggestWin = win;
    addXP(15 + Math.round(m * 6));
    state.crashHistory.unshift(crashPoint);
    state.crashHistory = state.crashHistory.slice(0, 15);
    checkAchievements();
    saveState(); updateHeader(); renderCrashHistory();

    $('crashMult').textContent = m.toFixed(2) + '×';
    $('crashMult').className = 'crash-mult win';
    drawCrashCurve(m, false, true);
    $('btnCrashStart').classList.remove('hidden');
    $('btnCrashCashout').classList.add('hidden');
    $('crashStatus').textContent = `✅ Забрал ${fmt(win)} ⭐ на ${m.toFixed(2)}× (краш был бы на ${crashPoint.toFixed(2)}×)`;
    playWinFanfare(m >= 5 ? 5 : 3);
    if (m >= 4) burstConfetti(90);
  }

  // =========================================================================
  // MINES 5x5
  // =========================================================================
  function minesMultiplier(revealedCount, numMines) {
    if (revealedCount <= 0) return 1.0;
    let p = 1.0;
    for (let i = 0; i < revealedCount; i++) {
      p *= (25 - numMines - i) / (25 - i);
    }
    return Math.max(1.01, (0.96 / p));
  }

  function renderMinesGrid(revealAll) {
    const grid = $('minesGrid');
    let html = '';
    for (let i = 0; i < 25; i++) {
      const isRev = minesRevealed.has(i);
      const isMine = minesSet.has(i);
      let cls = 'mine-cell';
      let txt = '❓';
      let dis = !minesActive || isRev;
      if (isRev && !isMine) { cls += ' safe'; txt = '⭐'; }
      else if (isRev && isMine) { cls += ' boom'; txt = '💣'; }
      else if (revealAll && isMine) { cls += ' dim'; txt = '💣'; dis = true; }
      else if (revealAll && !isMine) { cls += ' dim'; txt = '⭐'; dis = true; }
      html += `<button class="${cls}" data-mcell="${i}" ${dis ? 'disabled' : ''}>${txt}</button>`;
    }
    grid.innerHTML = html;
    grid.querySelectorAll('[data-mcell]').forEach((b) => {
      b.addEventListener('click', () => clickMineCell(parseInt(b.dataset.mcell, 10)));
    });
    const mult = minesMultiplier(minesRevealed.size, minesTotal);
    $('minesMultInfo').textContent = `Множитель: ${mult.toFixed(2)}× (${fmt(minesBetAmt * mult)} ⭐)`;
    if (minesActive && minesRevealed.size > 0) {
      $('btnMinesCashout').textContent = `💰 Забрать ${fmt(minesBetAmt * mult)} ⭐`;
    }
  }

  function startMines() {
    const bet = Math.max(10, Math.round(parseFloat($('minesBet').value || '100') || 100));
    const cnt = Math.max(1, Math.min(24, parseInt($('minesCount').value || '5', 10) || 5));
    if (state.stars < bet) { toast('Недостаточно ⭐ для ставки!', '#fb7185'); return; }
    state.stars -= bet;
    state.stats.totalWagered += bet;
    saveState(); updateHeader();

    minesBetAmt = bet;
    minesTotal = cnt;
    minesActive = true;
    minesSet.clear();
    minesRevealed.clear();
    while (minesSet.size < cnt) minesSet.add(Math.floor(Math.random() * 25));
    $('btnMinesStart').classList.add('hidden');
    $('btnMinesCashout').classList.remove('hidden');
    $('btnMinesCashout').disabled = true;
    $('minesStatus').textContent = `На поле ${cnt} мин. Открой безопасную клетку!`;
    renderMinesGrid(false);
  }

  function clickMineCell(idx) {
    if (!minesActive || minesRevealed.has(idx)) return;
    minesRevealed.add(idx);
    if (minesSet.has(idx)) {
      minesActive = false;
      $('btnMinesStart').classList.remove('hidden');
      $('btnMinesCashout').classList.add('hidden');
      $('minesStatus').textContent = `💣 Бабах! Потеряно ${fmt(minesBetAmt)} ⭐`;
      beep(120, 0.35, 'sawtooth', 0.09);
      renderMinesGrid(true);
      return;
    }
    beep(540 + minesRevealed.size * 50, 0.08, 'triangle', 0.05);
    $('btnMinesCashout').disabled = false;
    if (minesRevealed.size >= 25 - minesTotal) {
      cashoutMines();
      return;
    }
    renderMinesGrid(false);
  }

  function cashoutMines() {
    if (!minesActive || minesRevealed.size === 0) return;
    const mult = minesMultiplier(minesRevealed.size, minesTotal);
    const win = Math.round(minesBetAmt * mult);
    minesActive = false;
    state.stars += win;
    state.stats.totalWon += win;
    state.stats.minesWon++;
    if (win > state.stats.biggestWin) state.stats.biggestWin = win;
    addXP(12 + minesRevealed.size * 5);
    checkAchievements(); saveState(); updateHeader();
    $('btnMinesStart').classList.remove('hidden');
    $('btnMinesCashout').classList.add('hidden');
    $('minesStatus').textContent = `✅ Победа! Забрал ${fmt(win)} ⭐ (${mult.toFixed(2)}×)`;
    playWinFanfare(mult >= 3 ? 4 : 2);
    if (mult >= 3) burstConfetti(70);
    renderMinesGrid(true);
  }

  // =========================================================================
  // CONTRACTS / CRAFT
  // =========================================================================
  function renderContracts() {
    // Clean stale uids
    const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
    for (const id of [...craftSelectedUids]) {
      if (!invMap.has(id) || invMap.get(id).pinned) craftSelectedUids.delete(id);
    }
    const selItems = [...craftSelectedUids].map((id) => invMap.get(id));
    const sum = selItems.reduce((a, b) => a + b.price, 0);
    $('ctCount').textContent = `${selItems.length}/10`;
    $('ctSum').textContent = `${fmt(sum)} ⭐`;
    $('btnCtCraft').disabled = selItems.length < 3;
    $('ctRangeInfo').textContent = selItems.length >= 3
      ? `Ожидаемый диапазон крафта: ${fmt(sum * 0.45)} ⭐ .. ${fmt(sum * 2.8)} ⭐ (редкий шанс на ×3.5!)`
      : 'Добавь минимум 3 незакреплённых подарка из инвентаря.';

    const grid = $('ctInvGrid');
    const avail = state.inventory.filter((x) => !x.pinned).sort((a, b) => a.price - b.price);
    if (avail.length === 0) {
      grid.innerHTML = '<div class="panel-sub" style="padding:14px;">Нет доступных подарков. Открой кейсы!</div>';
      return;
    }
    grid.innerHTML = avail.map((it) => giftCardHTML(it, {
      selected: craftSelectedUids.has(it.uid),
      dataAttr: `data-ct="${it.uid}"`,
    })).join('');
    grid.querySelectorAll('[data-ct]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.dataset.ct;
        if (craftSelectedUids.has(id)) craftSelectedUids.delete(id);
        else if (craftSelectedUids.size < 10) craftSelectedUids.add(id);
        renderContracts();
      });
    });
  }

  function runContract() {
    if (craftSelectedUids.size < 3) return;
    const invMap = new Map(state.inventory.map((x) => [x.uid, x]));
    const used = [...craftSelectedUids].map((id) => invMap.get(id)).filter(Boolean);
    const sum = used.reduce((a, b) => a + b.price, 0);
    state.inventory = state.inventory.filter((x) => !craftSelectedUids.has(x.uid));
    craftSelectedUids.clear();

    // Target multiplier distribution around 0.96x avg with juicy jackpot tail!
    const r = Math.random();
    const mult = r < 0.04 ? rand(2.2, 3.6) : r < 0.22 ? rand(1.25, 2.2) : r < 0.65 ? rand(0.70, 1.25) : rand(0.40, 0.70);
    const targetVal = sum * mult;
    // Pick closest catalog item around targetVal
    const sorted = [...CATALOG].sort((a, b) => Math.abs(a.floor - targetVal) - Math.abs(b.floor - targetVal));
    const pool = sorted.slice(0, 6);
    const base = pool[Math.floor(Math.random() * pool.length)];
    const out = rollGiftInstance(base);
    grantItem(out);
    state.stats.crafts++;
    saveState(); updateHeader(); renderContracts();

    playWinFanfare(RARITY_ORDER[out.rarity] || 2);
    if (out.price >= sum * 1.3) burstConfetti(100);
    showModal('⚗️ Результат крафта!', `<div class="modal-wins">${giftCardHTML(out)}</div>
      <div class="panel-sub" style="text-align:center;font-family:var(--mono);">
        Потрачено: ${fmt(sum)} ⭐ → Получено: <b style="color:var(--star)">${fmt(out.price)} ⭐</b>
      </div>`);
  }

  // =========================================================================
  // INVENTORY & CODEX
  // =========================================================================
  function renderInventory() {
    const rarF = $('invFilterRar').value;
    const sortF = $('invSort').value;
    let items = [...state.inventory];
    if (rarF !== 'all') items = items.filter((x) => x.rarity === rarF);
    if (sortF === 'priceDesc') items.sort((a, b) => b.price - a.price);
    else if (sortF === 'priceAsc') items.sort((a, b) => a.price - b.price);
    else if (sortF === 'newest') items.sort((a, b) => b.acquiredAt - a.acquiredAt);
    else if (sortF === 'mintAsc') items.sort((a, b) => (a.mint || 9999999) - (b.mint || 9999999));

    const totalSum = state.inventory.reduce((a, b) => a + b.price, 0);
    $('invSummary').textContent = `${state.inventory.length} шт. • Общая стоимость: ${fmt(totalSum)} ⭐ (${fmtTon(totalSum / TON_RATE)} TON)`;

    const grid = $('invGrid');
    if (items.length === 0) {
      grid.innerHTML = '<div class="panel-sub" style="padding:18px;">Пусто! Открой кейсы или смени фильтр.</div>';
      return;
    }
    grid.innerHTML = items.map((it) => giftCardHTML(it, {
      actionsHtml: `<div class="gift-actions">
        <button class="btn btn-xs" data-pin="${it.uid}" title="Закрепить/открепить">${it.pinned ? '🔓' : '🔒'}</button>
        <button class="btn btn-danger btn-xs" data-sell="${it.uid}" ${it.pinned ? 'disabled' : ''}>Продать</button>
      </div>`,
    })).join('');

    grid.querySelectorAll('[data-pin]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const it = state.inventory.find((x) => x.uid === b.dataset.pin);
        if (it) { it.pinned = !it.pinned; saveState(); renderInventory(); }
      });
    });
    grid.querySelectorAll('[data-sell]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const it = state.inventory.find((x) => x.uid === b.dataset.sell);
        if (!it || it.pinned) return;
        state.inventory = state.inventory.filter((x) => x.uid !== it.uid);
        state.stars += it.price;
        beep(820, 0.06, 'sine', 0.04);
        saveState(); updateHeader(); renderInventory();
      });
    });
  }

  function renderCodex() {
    const q = ($('codexSearch').value || '').toLowerCase().trim();
    const tp = $('codexType').value;
    const rar = $('codexRar').value;
    const own = $('codexOwned').value;
    const sort = $('codexSort').value;
    const discSet = new Set(state.discovered);

    let list = CATALOG.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q) && !(g.drop || '').toLowerCase().includes(q)) return false;
      if (tp !== 'all' && g.type !== tp) return false;
      if (rar !== 'all' && g.rarity !== rar) return false;
      if (own === 'owned' && !discSet.has(g.slug)) return false;
      if (own === 'missing' && discSet.has(g.slug)) return false;
      return true;
    });

    if (sort === 'priceDesc') list.sort((a, b) => b.floor - a.floor);
    else if (sort === 'issuedAsc') list.sort((a, b) => (a.issued || 9999999) - (b.issued || 9999999));
    else if (sort === 'nameAsc') list.sort((a, b) => a.name.localeCompare(b.name));

    const pct = (state.discovered.length / CATALOG.length) * 100;
    $('codexProgressText').textContent = `Открыто: ${state.discovered.length} / ${CATALOG.length} (${pct.toFixed(1)}%) • Показано: ${list.length}`;
    $('codexBar').style.width = `${pct}%`;

    const grid = $('codexGrid');
    grid.innerHTML = list.map((g) => giftCardHTML(g, {
      locked: !discSet.has(g.slug),
      dataAttr: `data-cgid="${g.id}"`,
    })).join('');
    grid.querySelectorAll('[data-cgid]').forEach((el) => {
      el.addEventListener('click', () => openGiftDetailModal(el.dataset.cgid));
    });
  }

  function openGiftDetailModal(gid) {
    const g = BY_ID.get(gid);
    if (!g) return;
    const owned = state.inventory.filter((x) => x.slug === g.slug);
    const typeLbl = g.type === 'nft' ? 'Коллекционный NFT' : g.type === 'limited' ? 'Лимитированный' : 'Обычный';
    showModal(
      `${g.emoji} ${g.name}`,
      `<div style="display:grid;grid-template-columns:160px 1fr;gap:14px;align-items:center;">
         ${giftCardHTML(g)}
         <div style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;">
           <div>Тип: <b>${typeLbl}</b></div>
           <div>Редкость: <span class="rar-pill rar-${g.rarity}">${RARITY_LABELS[g.rarity]}</span></div>
           <div>Стартовая цена: <b>${fmt(g.stars)} ⭐</b></div>
           <div>Игровой floor: <b style="color:var(--star)">${fmt(g.floor)} ⭐ (${fmtTon(g.floor / TON_RATE)} TON)</b></div>
           <div>Тираж / выпущено: <b>${g.issued ? fmt(g.issued) + ' шт.' : (g.supply ? fmt(g.supply) + ' шт.' : 'безлимитный')}</b></div>
           <div>Дроп / дата: <b>${g.drop} • ${g.release}</b></div>
           <div>В инвентаре сейчас: <b>${owned.length} шт.</b></div>
           ${g.fragmentUrl ? `<div><a href="${g.fragmentUrl}" target="_blank" rel="noopener" style="color:var(--tg)">Открыть коллекцию на Fragment ↗</a></div>` : ''}
         </div>
       </div>`,
      [
        {
          label: 'Выбрать целью в Апгрейде',
          cls: 'btn-primary',
          onClick: () => {
            upgTargetGid = g.id;
            switchView('upgrader');
          },
        },
        { label: 'Закрыть' },
      ]
    );
  }

  // =========================================================================
  // PROFILE, STATS, ACHIEVEMENTS & SAVES
  // =========================================================================
  function renderProfile() {
    const s = state.stats;
    const net = s.totalWon - s.totalWagered;
    $('statsGrid').innerHTML = [
      ['Кейсов открыто', fmt(s.casesOpened)],
      ['NFT выбито', fmt(s.nftsDropped)],
      ['Крупнейший дроп', fmt(s.biggestWin) + ' ⭐'],
      ['Лучший Краш', s.bestCrash.toFixed(2) + '×'],
      ['Апгрейдов (вин/луз)', `${s.upgradesWon} / ${s.upgradesLost}`],
      ['Крафтов', fmt(s.crafts)],
      ['Всего поставлено', fmt(s.totalWagered) + ' ⭐'],
      ['Игровой профит', (net >= 0 ? '+' : '') + fmt(net) + ' ⭐'],
    ].map(([k, v]) => `<div class="stat-box"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');

    // Save slots
    const sg = $('slotsGrid');
    sg.innerHTML = [1, 2, 3].map((slot) => {
      const data = slot === activeSlot ? state : loadSlot(slot);
      const exists = !!localStorage.getItem(SAVE_PREFIX + slot) || slot === activeSlot;
      const dt = exists ? new Date(data.updatedAt || Date.now()).toLocaleString('ru-RU') : 'Пустой слот';
      return `
        <div class="slot-card ${slot === activeSlot ? 'active' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>Слот #${slot} ${slot === activeSlot ? '• АКТИВНЫЙ' : ''}</strong>
          </div>
          <div class="panel-sub" style="font-family:var(--mono);">
            ⭐ ${fmt(data.stars)} • 💎 ${fmtTon(data.ton)}<br>
            🎒 ${data.inventory.length} шт. • 📖 ${data.discovered.length}/${CATALOG.length}<br>
            🕒 ${dt}
          </div>
          <button class="btn btn-sm ${slot === activeSlot ? 'btn-primary' : ''}" data-slot="${slot}" ${slot === activeSlot ? 'disabled' : ''}>
            ${slot === activeSlot ? 'Выбран' : 'Загрузить слот'}
          </button>
        </div>`;
    }).join('');
    sg.querySelectorAll('[data-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        saveState();
        activeSlot = parseInt(b.dataset.slot, 10);
        state = loadSlot(activeSlot);
        saveState();
        updateHeader();
        renderAllCurrent();
        toast(`Загружен слот #${activeSlot}!`, '#2aabee');
      });
    });

    // Achievements
    $('achSummary').textContent = `${state.achievements.length} / ${ACHIEVEMENTS.length}`;
    $('achGrid').innerHTML = ACHIEVEMENTS.map((a) => {
      const done = state.achievements.includes(a.id);
      return `<div class="ach-card ${done ? 'done' : ''}">
        <div class="ic">${a.icon}</div>
        <div>
          <div class="t">${a.title}</div>
          <div class="d">${a.desc} • +${fmt(a.reward)} ⭐</div>
        </div>
      </div>`;
    }).join('');
  }

  function encodeSaveB64() {
    const json = JSON.stringify(state);
    return btoa(unescape(encodeURIComponent(json)));
  }
  function decodeSaveB64(str) {
    const json = decodeURIComponent(escape(atob(str.trim())));
    const parsed = JSON.parse(json);
    if (typeof parsed.stars !== 'number' || !Array.isArray(parsed.inventory)) {
      throw new Error('Invalid save');
    }
    return Object.assign(createFreshState('Слот ' + activeSlot), parsed, {
      stats: Object.assign(createFreshState().stats, parsed.stats || {}),
    });
  }

  // =========================================================================
  // VIEW SWITCHING & BINDINGS
  // =========================================================================
  function switchView(v) {
    currentView = v;
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    document.querySelectorAll('.view').forEach((p) => p.classList.toggle('active', p.id === 'view-' + v));
    renderAllCurrent();
  }

  function renderAllCurrent() {
    if (currentView === 'cases') renderCasesView();
    else if (currentView === 'upgrader') renderUpgrader();
    else if (currentView === 'crash') { renderCrashHistory(); drawCrashCurve(crashCurMult, false, false); }
    else if (currentView === 'mines') renderMinesGrid(!minesActive && minesRevealed.size > 0);
    else if (currentView === 'contracts') renderContracts();
    else if (currentView === 'inventory') renderInventory();
    else if (currentView === 'codex') renderCodex();
    else if (currentView === 'profile') renderProfile();
  }

  function bindAll() {
    document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.view)));
    $('btnCloseModal').addEventListener('click', closeModal);
    $('modalBackdrop').addEventListener('click', (e) => { if (e.target === $('modalBackdrop')) closeModal(); });

    $('btnSound').addEventListener('click', () => {
      state.muted = !state.muted; saveState(); updateHeader();
    });

    $('btnDaily').addEventListener('click', () => {
      const now = Date.now();
      const cool = 20 * 3600 * 1000;
      if (now - (state.lastDailyAt || 0) < cool) {
        const hrs = Math.ceil((cool - (now - state.lastDailyAt)) / 3600000);
        toast(`Бонус уже получен! Следующий через ~${hrs} ч.`, '#fbbf24');
        return;
      }
      state.dailyStreak = now - (state.lastDailyAt || 0) < 48 * 3600 * 1000 ? (state.dailyStreak || 0) + 1 : 1;
      const reward = 500 + Math.min(7, state.dailyStreak) * 250;
      state.stars += reward;
      state.lastDailyAt = now;
      saveState(); updateHeader();
      playWinFanfare(4); burstConfetti(60);
      toast(`🎁 Ежедневный бонус (день ${state.dailyStreak}): +${fmt(reward)} ⭐!`, '#fbbf24');
    });

    $('btnFaucet').addEventListener('click', () => {
      const add = state.stars < 500 ? 1500 : 1000;
      state.stars += add;
      saveState(); updateHeader();
      beep(660, 0.1, 'triangle', 0.05);
      toast(`Бот начислил +${fmt(add)} виртуальных ⭐!`, '#22c55e');
    });

    // Cases
    document.querySelectorAll('#multiOpenSeg .seg').forEach((b) => {
      b.addEventListener('click', () => {
        if (spinningCase) return;
        multiOpenCount = parseInt(b.dataset.n, 10);
        document.querySelectorAll('#multiOpenSeg .seg').forEach((x) => x.classList.toggle('active', x === b));
        renderCasesView();
      });
    });
    $('btnOpenCase').addEventListener('click', spinCase);

    // Upgrader
    $('upgExtraStars').addEventListener('input', renderUpgrader);
    $('btnUpgMaxStars').addEventListener('click', () => { $('upgExtraStars').value = Math.floor(state.stars); renderUpgrader(); });
    $('upgSearch').addEventListener('input', renderUpgrader);
    $('btnSpinUpgrade').addEventListener('click', runUpgrade);
    document.querySelectorAll('#upgQuickMults [data-m]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = getUpgradeParams();
        if (p.stakeTotal <= 0) { toast('Сначала выбери ставку!', '#fbbf24'); return; }
        const goal = p.stakeTotal * parseFloat(b.dataset.m);
        const best = [...CATALOG].sort((a, b) => Math.abs(a.floor - goal) - Math.abs(b.floor - goal))[0];
        if (best) { upgTargetGid = best.id; renderUpgrader(); }
      });
    });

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
    document.querySelectorAll('[data-mb]').forEach((b) => b.addEventListener('click', () => {
      const v = b.dataset.mb;
      $('minesBet').value = v === 'half' ? Math.max(10, Math.floor(state.stars / 2)) : v === 'all' ? Math.max(10, Math.floor(state.stars)) : v;
    }));
    document.querySelectorAll('[data-mc]').forEach((b) => b.addEventListener('click', () => { $('minesCount').value = b.dataset.mc; }));

    // Contracts
    $('btnCtClear').addEventListener('click', () => { craftSelectedUids.clear(); renderContracts(); });
    $('btnCtCraft').addEventListener('click', runContract);

    // Inventory
    $('invFilterRar').addEventListener('change', renderInventory);
    $('invSort').addEventListener('change', renderInventory);
    $('btnSellDupes').addEventListener('click', () => {
      const seen = new Set();
      let sold = 0, gain = 0;
      const keep = [];
      for (const it of [...state.inventory].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.price - a.price)) {
        if (it.pinned || !seen.has(it.slug)) { seen.add(it.slug); keep.push(it); }
        else { sold++; gain += it.price; }
      }
      if (!sold) { toast('Дубликатов нет!'); return; }
      state.inventory = keep; state.stars += gain;
      saveState(); updateHeader(); renderInventory();
      toast(`Продано ${sold} дубл. за ${fmt(gain)} ⭐`);
    });
    $('btnSellAll').addEventListener('click', () => {
      const sellable = state.inventory.filter((x) => !x.pinned);
      if (!sellable.length) { toast('Нет незакреплённых подарков!'); return; }
      const gain = sellable.reduce((a, b) => a + b.price, 0);
      showModal('Продать все подарки?', `<p>Продать <b>${sellable.length} шт.</b> (кроме 🔒) за <b style="color:var(--star)">${fmt(gain)} ⭐</b>?</p>`, [
        { label: 'Отмена' },
        {
          label: 'Продать', cls: 'btn-danger',
          onClick: () => {
            state.inventory = state.inventory.filter((x) => x.pinned);
            state.stars += gain; saveState(); updateHeader(); renderInventory();
            toast(`Продано за ${fmt(gain)} ⭐`);
          },
        },
      ]);
    });

    // Codex
    ['codexSearch', 'codexType', 'codexRar', 'codexOwned', 'codexSort'].forEach((id) => {
      $(id).addEventListener(id === 'codexSearch' ? 'input' : 'change', renderCodex);
    });

    // Swap
    $('btnSwapToTon').addEventListener('click', () => {
      const stars = Math.max(1, Math.floor(parseFloat($('swapAmount').value || '0') || 0));
      if (state.stars < stars) { toast('Недостаточно ⭐!', '#fb7185'); return; }
      state.stars -= stars; state.ton += stars / TON_RATE;
      saveState(); updateHeader(); toast(`Обменяно ${fmt(stars)} ⭐ → ${fmtTon(stars / TON_RATE)} TON`);
    });
    $('btnSwapToStars').addEventListener('click', () => {
      const ton = Math.max(0.01, parseFloat($('swapAmount').value || '0') || 0);
      if (state.ton < ton) { toast('Недостаточно TON!', '#fb7185'); return; }
      const add = Math.floor(ton * TON_RATE);
      state.ton -= ton; state.stars += add;
      saveState(); updateHeader(); toast(`Обменяно ${fmtTon(ton)} TON → ${fmt(add)} ⭐`);
    });

    // Saves Export / Import
    $('btnExportSave').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `giftdrop_slot${activeSlot}.json`;
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      toast('Сейв сохранён в .json!');
    });
    $('btnImportSaveFile').addEventListener('click', () => $('importFileInput').click());
    $('importFileInput').addEventListener('change', (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const parsed = JSON.parse(r.result);
          if (typeof parsed.stars !== 'number' || !Array.isArray(parsed.inventory)) throw new Error();
          state = Object.assign(createFreshState('Слот ' + activeSlot), parsed, {
            stats: Object.assign(createFreshState().stats, parsed.stats || {}),
          });
          saveState(); updateHeader(); renderAllCurrent();
          toast('Сейв успешно загружен из файла!', '#22c55e');
        } catch (_) { toast('Ошибка: неверный формат сейва!', '#fb7185'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });
    $('btnCopySaveCode').addEventListener('click', () => {
      const code = encodeSaveB64();
      navigator.clipboard?.writeText(code).then(
        () => toast('Код сейва скопирован в буфер!', '#22c55e'),
        () => showModal('Код сейва', `<textarea class="input" style="width:100%;height:140px;font-family:var(--mono);font-size:11px;">${code}</textarea>`)
      );
    });
    $('btnPasteSaveCode').addEventListener('click', () => {
      showModal('Импорт кода сейва', `<textarea id="pasteSaveArea" class="input" style="width:100%;height:130px;font-family:var(--mono);font-size:11px;" placeholder="Вставь сюда код сейва..."></textarea>`, [
        { label: 'Отмена' },
        {
          label: 'Загрузить', cls: 'btn-primary',
          onClick: () => {
            try {
              state = decodeSaveB64($('pasteSaveArea').value);
              saveState(); updateHeader(); renderAllCurrent();
              toast('Сейв восстановлен!', '#22c55e');
            } catch (_) { toast('Неверный код сейва!', '#fb7185'); }
          },
        },
      ]);
    });
    $('btnHardReset').addEventListener('click', () => {
      showModal('Сбросить слот #' + activeSlot + '?', '<p>Весь инвентарь, прогресс и баланс в текущем слоте будут сброшены до 2 500 ⭐.</p>', [
        { label: 'Отмена' },
        {
          label: 'Сбросить', cls: 'btn-danger',
          onClick: () => {
            state = createFreshState('Слот ' + activeSlot);
            saveState(); updateHeader(); renderAllCurrent();
            toast('Слот сброшен!');
          },
        },
      ]);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('brandSub').textContent = `Все ${CATALOG.length} подарка Telegram (123 NFT + 29 лимиток + 11 обычных) • Виртуальный симулятор`;
    bindAll();
    updateHeader();
    renderCasesView();
  });
})();
