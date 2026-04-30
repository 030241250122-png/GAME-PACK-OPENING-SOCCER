// ============================================================
// js/reveal.js – Reveal screen after pack opening
// ============================================================

const RevealScreen = (() => {
  let _confetti = null;
  let _stage    = null;
  let _player   = null;
  let _pack     = null;

  function init() {
    document.getElementById('reveal-screen').innerHTML = `
      <div id="rv-bg"></div>
      <canvas id="stage-canvas"></canvas>
      <!-- Podium -->
      <div class="rv-podium">
        <div class="rv-podium-bar">
          <span class="rv-podium-label">CC</span>
          <span class="rv-podium-label">CC</span>
          <span class="rv-podium-label">CC</span>
        </div>
      </div>
      <!-- Player figure -->
      <div id="stage-figure"></div>
      <!-- Card -->
      <div id="stage-card"></div>
      <!-- Stats right -->
      <div class="stats-side" id="stats-right"></div>
      <!-- Stats left -->
      <div class="stats-side" id="stats-left"></div>
      <!-- Confetti -->
      <canvas id="confetti-canvas"></canvas>
      <!-- HUD -->
      <div class="rv-hud">
        <div class="rv-hud-tl">
          <div class="ht" id="rv-pack-name">-</div>
          <div class="hs">Kiểm tra kết quả</div>
        </div>
        <div class="rv-hud-tr">
          <div class="hq-lbl">Số vật phẩm sở hữu</div>
          <div class="hq-val" id="rv-qty">SL:1</div>
        </div>
      </div>
      <!-- Actions -->
      <div class="rv-actions" id="rv-actions">
        <button class="btn btn-ghost" id="rv-back-btn">← Về Shop</button>
        <button class="btn btn-primary" id="rv-next-btn">Mở Tiếp →</button>
        <button class="btn btn-gold" id="rv-upgrade-btn">⬆ Nâng Cấp</button>
      </div>
    `;
    _confetti = new ConfettiSystem('confetti-canvas');
    _stage    = new StageRenderer('stage-canvas');

    document.getElementById('rv-back-btn').addEventListener('click', () => {
      cleanup(); switchScreen('pack');
    });
    document.getElementById('rv-next-btn').addEventListener('click', () => {
      cleanup(); switchScreen('pack');
    });
    document.getElementById('rv-upgrade-btn').addEventListener('click', () => {
      cleanup(); switchScreen('upgrade'); UpgradeScreen.refreshAll();
    });
  }

  function show(player, pack) {
    _player = player;
    _pack   = pack;

    // Add to inventory
    const entry = State.addToInventory(player);
    _player = entry;

    // HUD
    document.getElementById('rv-pack-name').textContent = pack?.name || '';
    document.getElementById('rv-qty').textContent       = `SL:${pack?.qty || 1}`;

    // BG
    const bgColors = {
      legendary: 'radial-gradient(ellipse at 50% 80%,#2A1040 0%,#100520 40%,#03050F 100%)',
      epic:      'radial-gradient(ellipse at 50% 80%,#3D2800 0%,#1A0D00 40%,#03050F 100%)',
      rare:      'radial-gradient(ellipse at 50% 80%,#001A3A 0%,#000D1F 40%,#03050F 100%)',
      uncommon:  'radial-gradient(ellipse at 50% 80%,#001A10 0%,#000D08 40%,#03050F 100%)',
    };
    document.getElementById('rv-bg').style.background = bgColors[player.rarity] || bgColors.rare;

    // Stage animation
    _stage.start(player);

    // Card
    const cardEl = document.getElementById('stage-card');
    cardEl.style.transform = 'translateX(-50%) scale(0)';
    cardEl.innerHTML = renderCardSVG(player, 172, 236);

    // Figure
    document.getElementById('stage-figure').innerHTML = buildFigureSVG(player);

    // Stats
    buildStatsRight(player);
    buildStatsLeft(player);

    // Animate sequence
    runRevealSequence(player);
  }

  function runRevealSequence(player) {
    const cardEl     = document.getElementById('stage-card');
    const figEl      = document.getElementById('stage-figure');
    const statsR     = document.getElementById('stats-right');
    const statsL     = document.getElementById('stats-left');
    const actionsEl  = document.getElementById('rv-actions');

    // Reset
    statsR.classList.remove('show');
    statsL.classList.remove('show');
    actionsEl.classList.remove('show');
    figEl.classList.remove('show');

    // 1. Card reveals with bounce
    setTimeout(() => {
      cardEl.style.transition = 'transform 0.7s cubic-bezier(0.34,1.56,0.64,1)';
      cardEl.style.transform  = 'translateX(-50%) scale(1)';
      // Mouse tilt on card
      cardEl.addEventListener('mousemove', onCardTilt);
      cardEl.addEventListener('mouseleave', () => {
        cardEl.style.transition = 'transform 0.5s ease';
        cardEl.style.transform  = 'translateX(-50%) scale(1)';
      });
    }, 200);

    // 2. Figure appears
    setTimeout(() => figEl.classList.add('show'), 500);

    // 3. Stats appear
    setTimeout(() => {
      statsR.classList.add('show');
      statsL.classList.add('show');
    }, 800);

    // 4. Confetti
    setTimeout(() => _confetti.start(player.rarity), 900);

    // 5. Actions
    setTimeout(() => actionsEl.classList.add('show'), 1200);

    // 6. Stop confetti (except legendary)
    if (player.rarity !== 'legendary') {
      setTimeout(() => _confetti.stop(), 5000);
    } else {
      setTimeout(() => _confetti.stop(), 8000);
    }
  }

  function onCardTilt(e) {
    const el   = document.getElementById('stage-card');
    const rect = el.getBoundingClientRect();
    const cx   = rect.left + rect.width / 2;
    const cy   = rect.top  + rect.height / 2;
    const rx   = (e.clientY - cy) / (rect.height / 2) * -14;
    const ry   = (e.clientX - cx) / (rect.width  / 2) *  14;
    el.style.transition = 'transform 0.05s';
    el.style.transform  = `translateX(-50%) scale(1.06) rotateX(${rx}deg) rotateY(${ry}deg)`;
  }

  function buildStatsRight(player) {
    const el     = document.getElementById('stats-right');
    const accent = player.cardAccent || '#FFD700';
    const statNames = { pace:'Tốc độ', shooting:'Sút', passing:'Chuyền', dribbling:'Rê bóng', defending:'Thủ', physical:'Thể lực' };
    el.innerHTML = `
      <div class="big-rating" style="color:${accent};text-shadow:0 0 30px ${accent}66;">${player.rating}</div>
      <div class="stats-grid-rv">
        ${Object.entries(player.stats || {}).map(([k,v]) => `
          <div class="stat-cell">
            <div class="lbl">${statNames[k]||k}</div>
            <div class="val" style="color:${accent};">${v}</div>
          </div>`).join('')}
      </div>`;
  }

  function buildStatsLeft(player) {
    const el     = document.getElementById('stats-left');
    const accent = player.cardAccent || '#FFD700';
    const icons  = { legendary:'👑', epic:'⭐', rare:'💎', uncommon:'🔵' };
    el.innerHTML = `
      <div class="left-icon" style="background:${player.cardColor}55;border:2px solid ${player.cardColor||'#444'};">
        <span>${icons[player.rarity]||'💎'}</span>
      </div>
      <div class="left-big" style="color:${accent};">${player.rating}</div>
      <div class="left-pos">${player.position}</div>
      <div style="margin-top:10px;">
        <div class="left-price-label">Câu lạc bộ</div>
        <div style="font-size:14px;font-weight:600;color:${accent};margin-top:2px;">${player.club||'-'}</div>
      </div>
      <div style="margin-top:8px;">
        <div class="left-price-label">Giá</div>
        <div class="left-price-val" style="color:${accent};">${Number(player.price).toLocaleString()}B</div>
      </div>`;
  }

  function buildFigureSVG(player) {
    const c = player.cardAccent || '#FFD700';
    const n = (player.id || 1) * 7 % 30 + 1;
    return `<svg width="110" height="200" viewBox="0 0 110 200" xmlns="http://www.w3.org/2000/svg">
      <defs><filter id="figShadow"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="${c}" flood-opacity=".5"/></filter></defs>
      <!-- Shadow on ground -->
      <ellipse cx="55" cy="196" rx="32" ry="5" fill="rgba(0,0,0,0.4)"/>
      <!-- Legs -->
      <rect x="33" y="135" width="18" height="52" rx="7" fill="${c}CC"/>
      <rect x="59" y="135" width="18" height="52" rx="7" fill="${c}CC"/>
      <!-- Boots -->
      <rect x="30" y="180" width="24" height="14" rx="5" fill="${c}" transform="rotate(-5 30 180)"/>
      <rect x="58" y="180" width="24" height="14" rx="5" fill="${c}" transform="rotate(5 58 180)"/>
      <!-- Body/jersey -->
      <rect x="27" y="72" width="56" height="68" rx="14" fill="${c}EE" filter="url(#figShadow)"/>
      <!-- Jersey number -->
      <text x="55" y="112" text-anchor="middle" font-family="'Bebas Neue',cursive" font-size="26" fill="rgba(0,0,0,0.35)">${n}</text>
      <!-- Arms -->
      <rect x="6" y="74" width="22" height="48" rx="10" fill="${c}CC" transform="rotate(-12 6 74)"/>
      <rect x="82" y="74" width="22" height="48" rx="10" fill="${c}CC" transform="rotate(12 104 74)"/>
      <!-- Neck -->
      <rect x="47" y="57" width="16" height="18" rx="5" fill="#F4C28D"/>
      <!-- Head -->
      <ellipse cx="55" cy="44" rx="22" ry="24" fill="#F4C28D"/>
      <!-- Hair -->
      <ellipse cx="55" cy="24" rx="22" ry="14" fill="${c}"/>
      <!-- Eyes -->
      <ellipse cx="46" cy="44" rx="3.5" ry="3" fill="#333"/>
      <ellipse cx="64" cy="44" rx="3.5" ry="3" fill="#333"/>
      <!-- Eyebrows -->
      <line x1="42" y1="39" x2="51" y2="38" stroke="#555" stroke-width="2" stroke-linecap="round"/>
      <line x1="59" y1="38" x2="68" y2="39" stroke="#555" stroke-width="2" stroke-linecap="round"/>
      <!-- Smile -->
      <path d="M 47 52 Q 55 58 63 52" stroke="#555" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <!-- Shine on head -->
      <ellipse cx="46" cy="36" rx="8" ry="5" fill="rgba(255,255,255,0.2)" transform="rotate(-20 46 36)"/>
    </svg>`;
  }

  function cleanup() {
    _confetti.stop();
    _stage.stop();
    document.getElementById('stage-card').removeEventListener('mousemove', onCardTilt);
  }

  return { init, show };
})();
