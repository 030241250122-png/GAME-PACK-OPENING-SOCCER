// ============================================================
// js/shop.js – Pack Opening Shop Screen
// ============================================================

const ShopScreen = (() => {
  const RARITY_CFG = {
    legendary: { bg:'#18083A', border:'#9B59FF', glow:'#8B45FF', accent:'#FFD700', btn:'#9B59FF' },
    epic:      { bg:'#2A1500', border:'#F59E0B', glow:'#E08B00', accent:'#FFD700', btn:'#F59E0B' },
    rare:      { bg:'#001530', border:'#3B82F6', glow:'#2A70E0', accent:'#00E5FF', btn:'#3B82F6' },
    uncommon:  { bg:'#001A10', border:'#10B981', glow:'#00CC70', accent:'#00FF88', btn:'#10B981' },
  };

  function init() {
    buildLayout();
    renderPackGrid();
    bindEvents();
  }

  function buildLayout() {
    const screen = document.getElementById('pack-screen');
    screen.innerHTML = `
    <!-- Shop Header -->
    <div class="shop-header">
      <div style="display:flex;align-items:center;gap:12px;">
        <div class="shop-logo">⚽ FC ONLINE</div>
        <div class="shop-tag">VẬT PHẨM</div>
      </div>
      <div class="g-chips">
        <div class="chip chip-cyan">🏆 LV 3</div>
        <div class="chip chip-gold">🎖 <span id="shop-vp">22,258</span> Boost VP</div>
        <div class="chip chip-gold">🪙 <span id="shop-gold">354,448,053</span>B</div>
      </div>
    </div>

    <!-- Body -->
    <div class="shop-body">
      <!-- Sidebar -->
      <div class="shop-sidebar">
        <div class="sb-section">
          <div class="sb-title">Loại sản phẩm ▲</div>
          <label class="sb-item"><input type="checkbox"> Gói</label>
          <label class="sb-item active"><input type="checkbox" checked> Gói cầu thủ</label>
          <label class="sb-item"><input type="checkbox"> Gói HLV</label>
          <label class="sb-item"><input type="checkbox"> Giá lập</label>
          <label class="sb-item"><input type="checkbox"> Gói Starpoint</label>
          <label class="sb-item"><input type="checkbox"> Vật phẩm may mắn</label>
          <label class="sb-item"><input type="checkbox"> Khác</label>
          <label class="sb-item"><input type="checkbox"> Coupon giảm giá</label>
          <label class="sb-item"><input type="checkbox"> Phòng thay đồ</label>
          <label class="sb-item"><input type="checkbox"> VP nâng cấp</label>
        </div>
        <div class="sb-sep"></div>
        <div class="sb-section">
          <div class="sb-title">Sắp xếp ▲</div>
          <label class="sb-item"><input type="radio" name="sort"> Mới nhất</label>
          <label class="sb-item"><input type="radio" name="sort"> Cũ nhất</label>
          <label class="sb-item"><input type="radio" name="sort"> Giảm dần</label>
          <label class="sb-item active"><input type="radio" name="sort" checked> Tăng dần</label>
          <label class="sb-item"><input type="radio" name="sort"> Đến ngày hết hạn</label>
        </div>
      </div>

      <!-- Main -->
      <div class="shop-main">
        <div class="shop-tabs">
          <div class="shop-tab">Kho</div>
          <div class="shop-tab active">• Vật phẩm</div>
        </div>
        <div class="shop-meta">Số loại đang sở hữu: <em>53</em> / 1,000 cái</div>
        <div class="pack-grid" id="pack-grid"></div>
      </div>
    </div>

    <!-- Footer -->
    <div class="shop-footer">
      <div class="footer-nav">
        <div class="footer-tab">Quản lý CT</div>
        <div class="footer-tab">Trung tâm nhiệm vụ</div>
        <div class="footer-tab">Phòng thay đồ</div>
        <div class="footer-tab">TTCN</div>
        <div class="footer-tab">Theo dõi</div>
        <div class="footer-tab active">Vật phẩm</div>
        <div class="footer-tab">Shop</div>
        <div class="footer-tab">CLB</div>
        <div class="footer-tab">Sự kiện</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="footer-count">Số lượng lựa chọn: 0 / 150 món</span>
        <button class="btn btn-ghost btn-sm">Chọn tất cả</button>
        <button class="btn btn-primary btn-sm">Chọn VP để mở</button>
      </div>
    </div>

    <!-- Waiting overlay (pack chosen, click to open) -->
    <div id="waiting-overlay">
      <div class="wait-pack-area">
        <div class="wait-glow" id="wait-glow"></div>
        <div class="wait-svg" id="wait-svg"></div>
      </div>
      <div class="wait-name" id="wait-name">Đang tải...</div>
      <button class="wait-open-btn" id="wait-open-btn">▶ MỞ GÓI</button>
    </div>

    <!-- Sequence canvas (tunnel animation) -->
    <canvas id="seq-canvas"></canvas>
    `;
  }

  function renderPackGrid() {
    const grid = document.getElementById('pack-grid');
    grid.innerHTML = State.packs.map(pack => {
      const cfg = RARITY_CFG[pack.rarity] || RARITY_CFG.uncommon;
      const badgeClass = pack.tag === 'Hot' ? 'badge-hot' : 'badge-new';
      return `
      <div class="pack-card" data-pack-id="${pack.id}" style="border-color:${cfg.border}28;">
        <div class="pack-badge ${badgeClass}">${pack.tag}</div>
        <div class="pack-visual" style="background:linear-gradient(175deg,${cfg.bg} 0%,#050810 100%);">
          <div class="pack-visual-glow" style="background:radial-gradient(ellipse,${cfg.glow}42 0%,transparent 70%);"></div>
          <div class="pack-svg-wrap">${buildPackSVG(pack, cfg)}</div>
        </div>
        <div class="pack-info">
          <div class="pack-name">${pack.name}</div>
          <div class="pack-qty" style="color:${cfg.accent};">SL:${pack.qty}</div>
          <div class="pack-price" style="color:${cfg.accent};">🎖 ${Number(pack.price).toLocaleString()} ${pack.currency}</div>
        </div>
        <button class="pack-open-btn" style="background:linear-gradient(90deg,${cfg.glow},${cfg.btn});">▶ MỞ GÓI</button>
      </div>`;
    }).join('');
  }

  function bindEvents() {
    document.getElementById('pack-grid').addEventListener('click', e => {
      const card = e.target.closest('.pack-card');
      if (!card) return;
      const packId = parseInt(card.dataset.packId);
      selectPack(packId);
    });

    document.getElementById('wait-open-btn').addEventListener('click', startSequence);

    // Skip on canvas click
    document.getElementById('seq-canvas').addEventListener('click', () => {
      if (window._seqSystem) window._seqSystem.stop();
      showRevealScreen();
    });
  }

  function selectPack(packId) {
    const pack   = State.packs.find(p => p.id === packId);
    if (!pack) return;
    const pool   = pack.playerPool;
    const pid    = pool[Math.floor(Math.random() * pool.length)];
    const player = State.players.find(p => p.id === pid) || State.players[0];
    State.currentPack   = pack;
    State.currentPlayer = player;

    // Style waiting overlay
    const cfg  = RARITY_CFG[pack.rarity] || RARITY_CFG.uncommon;
    const glow = document.getElementById('wait-glow');
    const svg  = document.getElementById('wait-svg');
    glow.style.background = `radial-gradient(ellipse, ${cfg.glow}66 0%, transparent 70%)`;
    svg.innerHTML  = buildWaitPackSVG(pack, cfg, player);
    document.getElementById('wait-name').textContent  = pack.name;
    document.getElementById('wait-open-btn').style.background =
      `linear-gradient(90deg, ${cfg.glow}, ${cfg.btn})`;
    document.getElementById('wait-open-btn').style.color = '#000';
    document.getElementById('wait-open-btn').style.boxShadow = `0 0 30px ${cfg.glow}`;

    document.getElementById('waiting-overlay').classList.add('active');
  }

  function startSequence() {
    document.getElementById('waiting-overlay').classList.remove('active');
    const seq = new PackSequence();
    window._seqSystem = seq;
    seq.start(State.currentPlayer, () => {
      showRevealScreen();
    });
  }

  function showRevealScreen() {
    switchScreen('reveal');
    RevealScreen.show(State.currentPlayer, State.currentPack);
  }

  // ── Pack SVGs ─────────────────────────────────────────────
  function buildPackSVG(pack, cfg) {
    const id = `p${pack.id}`;
    const svgs = {
      legendary: `<svg width="92" height="122" viewBox="0 0 92 122" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lg${id}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${cfg.border}"/><stop offset="50%" stop-color="${cfg.bg}"/><stop offset="100%" stop-color="${cfg.glow}"/>
          </linearGradient>
          <filter id="gf${id}"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect x="2" y="2" width="88" height="118" rx="9" fill="url(#lg${id})" stroke="${cfg.border}" stroke-width="1.5"/>
        <rect x="8" y="8" width="76" height="106" rx="6" fill="rgba(0,0,0,.28)" stroke="${cfg.accent}33" stroke-width="1"/>
        <polygon points="46,22 38,36 24,32 32,44 60,44 68,32 54,36" fill="${cfg.accent}" filter="url(#gf${id})" opacity=".92"/>
        <rect x="32" y="50" width="28" height="14" rx="3" fill="${cfg.border}AA" stroke="${cfg.accent}88" stroke-width=".8"/>
        <text x="46" y="61" text-anchor="middle" font-size="9" fill="white" font-family="Orbitron,monospace" font-weight="700">CC</text>
        <text x="46" y="82" text-anchor="middle" font-size="20" fill="white" font-family="Bebas Neue,cursive" filter="url(#gf${id})">125+</text>
        <text x="46" y="96" text-anchor="middle" font-size="8" fill="${cfg.accent}" font-family="Orbitron,monospace" opacity=".85">LEGENDARY</text>
        <line x1="8" y1="8" x2="20" y2="8" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="8" y1="8" x2="8" y2="20" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="84" y1="8" x2="72" y2="8" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="84" y1="8" x2="84" y2="20" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="8" y1="114" x2="20" y2="114" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="8" y1="114" x2="8" y2="102" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="84" y1="114" x2="72" y2="114" stroke="${cfg.accent}" stroke-width="2"/>
        <line x1="84" y1="114" x2="84" y2="102" stroke="${cfg.accent}" stroke-width="2"/>
      </svg>`,
      epic: `<svg width="92" height="122" viewBox="0 0 92 122" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="eg${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${cfg.border}"/><stop offset="100%" stop-color="${cfg.bg}"/>
        </linearGradient></defs>
        <rect x="2" y="2" width="88" height="118" rx="9" fill="url(#eg${id})" stroke="${cfg.border}" stroke-width="1.5"/>
        <polygon points="46,18 52,34 68,34 56,44 60,60 46,50 32,60 36,44 24,34 40,34" fill="${cfg.accent}" opacity=".92"/>
        <text x="46" y="78" text-anchor="middle" font-size="18" fill="white" font-family="Bebas Neue,cursive">119+</text>
        <text x="46" y="94" text-anchor="middle" font-size="8" fill="${cfg.accent}" font-family="Orbitron,monospace">TOTY NOMINEE</text>
        <rect x="28" y="100" width="36" height="12" rx="3" fill="${cfg.border}88"/>
        <text x="46" y="110" text-anchor="middle" font-size="8" fill="white" font-family="Orbitron,monospace">EPIC</text>
      </svg>`,
      rare: `<svg width="92" height="122" viewBox="0 0 92 122" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="rg${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${cfg.border}"/><stop offset="100%" stop-color="${cfg.bg}"/>
        </linearGradient></defs>
        <rect x="2" y="2" width="88" height="118" rx="9" fill="url(#rg${id})" stroke="${cfg.border}" stroke-width="1.5"/>
        <circle cx="46" cy="46" r="22" fill="none" stroke="${cfg.accent}88" stroke-width="2"/>
        <circle cx="46" cy="46" r="13" fill="${cfg.accent}33"/>
        <text x="46" y="52" text-anchor="middle" font-size="12" fill="white" font-family="Orbitron,monospace" font-weight="700">MDL</text>
        <text x="46" y="80" text-anchor="middle" font-size="17" fill="white" font-family="Bebas Neue,cursive">102+</text>
        <text x="46" y="96" text-anchor="middle" font-size="8" fill="${cfg.accent}" font-family="Orbitron,monospace">RARE PACK</text>
      </svg>`,
      uncommon: `<svg width="92" height="122" viewBox="0 0 92 122" xmlns="http://www.w3.org/2000/svg">
        <defs><linearGradient id="ug${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${cfg.border}"/><stop offset="100%" stop-color="${cfg.bg}"/>
        </linearGradient></defs>
        <rect x="2" y="2" width="88" height="118" rx="9" fill="url(#ug${id})" stroke="${cfg.border}" stroke-width="1.5"/>
        <rect x="20" y="26" width="52" height="56" rx="6" fill="${cfg.accent}22" stroke="${cfg.accent}66" stroke-width="1.5" transform="rotate(12 46 54)"/>
        <rect x="20" y="26" width="52" height="56" rx="6" fill="${cfg.accent}12" stroke="${cfg.accent}44" stroke-width="1" transform="rotate(-8 46 54)"/>
        <text x="46" y="64" text-anchor="middle" font-size="11" fill="white" font-family="Orbitron,monospace" font-weight="700">MULTI</text>
        <text x="46" y="96" text-anchor="middle" font-size="8" fill="${cfg.accent}" font-family="Orbitron,monospace">PACK</text>
      </svg>`,
    };
    return svgs[pack.rarity] || svgs.uncommon;
  }

  function buildWaitPackSVG(pack, cfg, player) {
    return `<svg width="220" height="300" viewBox="0 0 220 300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${cfg.border}"/>
          <stop offset="50%" stop-color="${cfg.bg}"/>
          <stop offset="100%" stop-color="${cfg.glow}"/>
        </linearGradient>
        <filter id="wglow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="4" y="4" width="212" height="292" rx="18" fill="url(#wg)" stroke="${cfg.border}" stroke-width="2"/>
      <rect x="14" y="14" width="192" height="272" rx="12" fill="rgba(0,0,0,.3)" stroke="${cfg.accent}33" stroke-width="1"/>
      <!-- Hex pattern -->
      ${Array.from({length:16},(_,i)=>{
        const cx=(i%4)*55+28, cy=Math.floor(i/4)*62+30;
        return `<polygon points="${cx},${cy-18} ${cx+16},${cy-9} ${cx+16},${cy+9} ${cx},${cy+18} ${cx-16},${cy+9} ${cx-16},${cy-9}" fill="none" stroke="${cfg.accent}" stroke-width=".6" opacity=".15"/>`;
      }).join('')}
      <!-- Center emblem -->
      <circle cx="110" cy="130" r="55" fill="rgba(0,0,0,.4)" stroke="${cfg.accent}55" stroke-width="2"/>
      <text x="110" y="115" text-anchor="middle" font-family="Bebas Neue,cursive" font-size="42" fill="white" filter="url(#wglow)">${player.rating}</text>
      <text x="110" y="140" text-anchor="middle" font-family="Orbitron,monospace" font-size="14" fill="${cfg.accent}" font-weight="700">${player.position}</text>
      <text x="110" y="162" text-anchor="middle" font-size="22">${getFlag(player.flagCode||'br')}</text>
      <!-- Rarity -->
      <text x="110" y="210" text-anchor="middle" font-family="Orbitron,monospace" font-size="11" fill="${cfg.accent}" opacity=".8">${pack.rarity.toUpperCase()}</text>
      <!-- Pack name -->
      <text x="110" y="238" text-anchor="middle" font-family="Rajdhani,sans-serif" font-size="13" fill="rgba(255,255,255,.7)">${pack.name.length>24?pack.name.slice(0,23)+'…':pack.name}</text>
      <!-- Corners -->
      <line x1="14" y1="14" x2="32" y2="14" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="14" y1="14" x2="14" y2="32" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="206" y1="14" x2="188" y2="14" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="206" y1="14" x2="206" y2="32" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="14" y1="286" x2="32" y2="286" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="14" y1="286" x2="14" y2="268" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="206" y1="286" x2="188" y2="286" stroke="${cfg.accent}" stroke-width="2.5"/>
      <line x1="206" y1="286" x2="206" y2="268" stroke="${cfg.accent}" stroke-width="2.5"/>
    </svg>`;
  }

  function updateCurrency() {
    const gEl = document.getElementById('shop-gold');
    const vEl = document.getElementById('shop-vp');
    if (gEl) gEl.textContent = Number(State.gold).toLocaleString();
    if (vEl) vEl.textContent = Number(State.vp).toLocaleString();
  }

  return { init, updateCurrency };
})();
