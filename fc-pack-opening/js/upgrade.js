// ============================================================
// js/upgrade.js – Màn hình nâng cấp cầu thủ
// ============================================================

const UpgradeScreen = (() => {
  let selectedPlayerUid = null;
  let fodderUids        = [];
  let activeTab         = 'owned';   // owned | buy | bulk
  let activeRollerTab   = 'starters'; // starters | reserves | fodder
  let rollerOpen        = false;
  let successRate       = 30;        // default %
  let selectedFodderSlot = null;

  // ── INIT ─────────────────────────────────────────────────
  function init() {
    buildLayout();
    bindEvents();
    refreshAll();
  }

  // ── BUILD HTML ────────────────────────────────────────────
  function buildLayout() {
    const screen = document.getElementById('upgrade-screen');
    screen.innerHTML = `
    <!-- Header -->
    <div class="upgrade-header">
      <div style="display:flex;align-items:center;gap:12px;">
        <div class="upgrade-logo">⚽ NÂNG CẤP CẦU THỦ</div>
        <div style="font-size:9px;font-family:'Orbitron',monospace;color:var(--neon-cyan);background:rgba(0,229,255,.1);border:1px solid rgba(0,229,255,.25);padding:2px 9px;border-radius:10px;letter-spacing:1px;">QUẢN LÝ ĐỘI HÌNH</div>
      </div>
      <div class="g-chips">
        <div class="chip chip-gold">🪙 <span id="ug-gold">0</span>B</div>
        <div class="chip chip-cyan">🎖 <span id="ug-vp">0</span> VP</div>
      </div>
    </div>

    <!-- Body: LEFT + RIGHT -->
    <div class="upgrade-body">

      <!-- ══ LEFT PANEL (3.5) ══ -->
      <div class="upgrade-left">

        <!-- TOP 4: card display + info -->
        <div class="ugl-top">
          <!-- Card area -->
          <div class="ugl-card-area" id="ug-card-area">
            <div class="ugl-card-placeholder" id="ug-card-placeholder">
              <span class="icon">🃏</span>
              <span>Chọn cầu thủ<br>để nâng cấp</span>
            </div>
            <div id="ug-card-display" style="display:none;"></div>
            <!-- LED Frame -->
            <div class="ugl-led-frame" id="ug-led-frame">◄ UPGRADE ►</div>
          </div>
          <!-- Info -->
          <div class="ugl-info" id="ug-info-panel">
            <div id="ug-no-player" style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;color:var(--text-3);font-size:11px;font-family:'Orbitron',monospace;text-align:center;gap:8px;">
              <span style="font-size:28px;opacity:.4;">👆</span>
              <span>Chọn cầu thủ từ<br>danh sách bên phải</span>
            </div>
            <div id="ug-player-info" style="display:none;">
              <div class="ugl-player-name" id="ug-pname">-</div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">Cấp thẻ</span><span class="ugl-stat-val highlight" id="ug-plevel">-</span></div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">C.Số (OVR)</span><span class="ugl-stat-val" id="ug-povr">-</span></div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">Vị trí</span><span class="ugl-stat-val" id="ug-ppos">-</span></div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">Đặc điểm</span><span class="ugl-stat-val" id="ug-pspec">0</span></div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">Huấn luyện</span><span class="ugl-stat-val" id="ug-ptrain">-</span></div>
              <div class="ugl-stat-row" id="ug-skill-row" style="display:flex;gap:4px;align-items:center;">
                <span class="ugl-stat-label">Kỹ thuật</span>
                <div id="ug-stars" style="display:flex;gap:2px;margin-left:auto;"></div>
              </div>
              <div class="ugl-stat-row"><span class="ugl-stat-label">Giá</span><span class="ugl-stat-val" id="ug-pprice" style="color:var(--neon-gold);">-</span></div>
            </div>
          </div>
        </div>

        <!-- Change player button -->
        <button class="change-player-btn" id="change-player-btn">
          <span>Thay đổi cầu thủ</span>
          <span class="arrow" id="roller-arrow">▼</span>
        </button>

        <!-- Roller dropdown -->
        <div class="player-roller" id="player-roller">
          <div class="roller-team-tabs">
            <div class="roller-tab active" data-rtab="starters">
              <span style="font-size:18px;">🔴</span> MAN UTD (Chính)
            </div>
            <div class="roller-tab" data-rtab="reserves">
              <span style="font-size:16px;">⚡</span> Dự bị
            </div>
            <div class="roller-tab" data-rtab="fodder">
              <span style="font-size:16px;">📦</span> Phôi
            </div>
          </div>
          <div class="roller-list" id="roller-list"></div>
        </div>

        <!-- BOTTOM 6: upgrade options -->
        <div class="ugl-bot">
          <!-- Options -->
          <div class="ugl-opt-row">
            <span class="ugl-opt-label">Tăng tỉ lệ nâng cấp <span class="help">?</span></span>
            <span class="ugl-opt-val" style="color:var(--text-3);">🛡 Không áp dụng</span>
          </div>
          <div class="ugl-opt-row">
            <span class="ugl-opt-label">Bảo vệ cầu thủ <span class="help">?</span></span>
            <span class="ugl-opt-val" style="color:var(--text-3);">🔒 Không áp dụng</span>
          </div>
          <div class="ugl-opt-row">
            <span class="ugl-opt-label">Bảo vệ nâng cấp</span>
            <span class="ugl-opt-val" style="color:var(--text-3);">🛡 Không áp dụng</span>
          </div>
          <div class="ugl-opt-row">
            <span class="ugl-opt-label">Tăng % nâng cấp <span class="help">?</span></span>
            <div class="percent-btns" id="pct-btns">
              <button class="pct-btn active" data-pct="30">1</button>
              <button class="pct-btn" data-pct="45">2</button>
              <button class="pct-btn" data-pct="55">3</button>
              <button class="pct-btn" data-pct="65">4</button>
              <button class="pct-btn" data-pct="80">5</button>
            </div>
          </div>

          <!-- Fodder slots label + success rate -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
            <div class="fodder-label">Cầu thủ sử dụng <span style="color:var(--text-3);font-size:10px;">(tối đa 5 CT)</span></div>
            <div style="font-family:'Orbitron',monospace;font-size:11px;color:var(--neon-cyan);">
              Tỉ lệ: <span id="ug-rate" style="color:var(--neon-green);font-weight:700;">30%</span>
            </div>
          </div>

          <!-- Fodder slots -->
          <div class="fodder-slots" id="fodder-slots">
            ${[0,1,2,3,4].map(i => `
              <div class="fodder-slot" data-slot="${i}" id="fodder-slot-${i}">
                <div class="fs-empty"><span class="plus">+</span></div>
                <div class="fodder-card-mini" id="fodder-mini-${i}"></div>
                <div class="remove-fodder" data-slot="${i}">✕</div>
              </div>
            `).join('')}
          </div>

          <!-- Action row -->
          <div class="ugl-action-row">
            <button class="btn btn-danger btn-sm" id="ug-reset-btn">↩ N.Cấp lại</button>
            <div class="ugl-n-count">N.Cấp: <span id="ug-ncap-count">0</span></div>
            <button class="btn btn-gold" id="ug-upgrade-btn" disabled>
              Tiếp theo →
            </button>
          </div>
        </div>
      </div>

      <!-- ══ RIGHT PANEL (6.5) ══ -->
      <div class="upgrade-right">

        <!-- Tabs -->
        <div class="ur-tabs">
          <div class="ur-tab active" data-utab="owned">Cầu thủ đang sở hữu</div>
          <div class="ur-tab" data-utab="buy">Mua cầu thủ</div>
          <div class="ur-tab" data-utab="bulk">Mua hàng loạt</div>
        </div>

        <!-- Info bar -->
        <div class="ur-info-bar">
          <span class="ur-hint">Tỉ lệ thành công sẽ cao hơn khi sử dụng cầu thủ có chỉ số cao.</span>
          <span class="ur-count"><span id="ur-used">0</span><span style="color:var(--text-2);font-size:11px;">/5</span></span>
        </div>

        <!-- Table -->
        <div class="ur-table-wrap">
          <table class="ur-table">
            <thead>
              <tr>
                <th>Tăng</th>
                <th>Vị trí</th>
                <th colspan="2">Tên cầu thủ</th>
                <th>OVR</th>
                <th>Thẻ</th>
                <th>Khóa</th>
                <th>Giá</th>
                <th></th>
              </tr>
            </thead>
            <tbody id="ur-tbody"></tbody>
          </table>
        </div>

        <!-- Bottom action bar -->
        <div class="ur-bottom-bar">
          <button class="btn btn-danger btn-sm" id="ur-protect-btn">🛡 Bảo vệ nâng cấp</button>
          <button class="btn btn-ghost btn-sm" style="flex:2;" id="ur-next-btn" disabled>N.Cấp lại &nbsp; <span style="color:var(--neon-cyan);">0</span></button>
          <button class="btn btn-gold" id="ur-confirm-btn" disabled>Tiếp theo →</button>
        </div>
      </div>
    </div>

    <!-- Confirm Upgrade Modal -->
    <div class="modal-overlay" id="confirm-modal">
      <div class="modal-box">
        <div class="modal-title">Tiến hành nâng cấp</div>
        <div style="display:flex;gap:18px;margin-bottom:16px;">
          <div class="confirm-card-preview" id="confirm-card-preview"></div>
          <div class="confirm-info">
            <div style="font-family:'Orbitron',monospace;font-size:15px;font-weight:700;margin-bottom:12px;" id="confirm-name">-</div>
            <div class="confirm-row"><span class="label">Giá trị hiện tại</span><span class="value" id="confirm-cur">-</span></div>
            <div class="confirm-row"><span class="label">Giá trị dự đoán</span><span class="value" id="confirm-pred">-</span></div>
            <div class="confirm-row"><span class="label">Chi phí tiêu hao</span><span class="cost" id="confirm-cost">-</span></div>
            <div class="confirm-note" id="confirm-note">Bạn có muốn tiếp tục không?</div>
          </div>
        </div>
        <div class="confirm-btns">
          <button class="btn btn-primary" id="confirm-yes">Tiến hành</button>
          <button class="btn btn-ghost" id="confirm-no">Hủy bỏ</button>
        </div>
      </div>
    </div>

    <!-- Upgrade Result -->
    <div id="upgrade-result">
      <canvas id="ur-firework-canvas"></canvas>
      <div class="ur-result-title" id="ur-result-title">NÂNG CẤP THÀNH CÔNG!</div>
      <div class="ur-result-subtitle" id="ur-result-sub">Cầu thủ đã được nâng cấp lên cấp mới</div>
      <div class="ur-result-card" id="ur-result-card"></div>
      <div class="ur-result-stats" id="ur-result-stats"></div>
      <button class="btn btn-primary" id="ur-result-close" style="margin-top:12px;">Đóng</button>
    </div>
    `;
  }

  // ── BIND EVENTS ───────────────────────────────────────────
  function bindEvents() {
    // Change player roller toggle
    document.getElementById('change-player-btn').addEventListener('click', toggleRoller);

    // Roller tabs
    document.querySelectorAll('[data-rtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-rtab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeRollerTab = btn.dataset.rtab;
        renderRollerList();
      });
    });

    // Right panel tabs
    document.querySelectorAll('[data-utab]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-utab]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.dataset.utab;
        renderRightTable();
      });
    });

    // Percent buttons
    document.getElementById('pct-btns').addEventListener('click', e => {
      const btn = e.target.closest('.pct-btn');
      if (!btn) return;
      document.querySelectorAll('.pct-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      successRate = parseInt(btn.dataset.pct);
      document.getElementById('ug-rate').textContent = successRate + '%';
    });

    // Fodder slots – click empty to open fodder picker
    document.getElementById('fodder-slots').addEventListener('click', e => {
      const slot = e.target.closest('.fodder-slot');
      const rm   = e.target.closest('.remove-fodder');
      if (rm) { removeFodder(parseInt(rm.dataset.slot)); return; }
      if (slot && !slot.classList.contains('filled')) {
        selectedFodderSlot = parseInt(slot.dataset.slot);
        // Switch right panel to owned tab and mark as fodder-pick mode
        document.querySelectorAll('[data-utab]').forEach(b => b.classList.remove('active'));
        document.querySelector('[data-utab="owned"]').classList.add('active');
        activeTab = 'owned';
        renderRightTable(true);
        showToast('Chọn cầu thủ phôi từ danh sách →');
      }
    });

    // Upgrade button
    document.getElementById('ug-upgrade-btn').addEventListener('click', openConfirm);
    document.getElementById('ur-confirm-btn').addEventListener('click', openConfirm);

    // Confirm modal
    document.getElementById('confirm-yes').addEventListener('click', doUpgrade);
    document.getElementById('confirm-no').addEventListener('click', () => {
      document.getElementById('confirm-modal').classList.remove('active');
    });

    // Result close
    document.getElementById('ur-result-close').addEventListener('click', () => {
      document.getElementById('upgrade-result').classList.remove('active');
      refreshAll();
    });

    // Reset
    document.getElementById('ug-reset-btn').addEventListener('click', () => {
      fodderUids = [];
      renderFodderSlots();
      updateActionButtons();
    });
  }

  // ── ROLLER TOGGLE ─────────────────────────────────────────
  function toggleRoller() {
    rollerOpen = !rollerOpen;
    const roller = document.getElementById('player-roller');
    const arrow  = document.getElementById('roller-arrow');
    const btn    = document.getElementById('change-player-btn');
    if (rollerOpen) {
      renderRollerList();
      // Measure content height
      roller.classList.add('open');
      const listH = Math.min(220, State.starters.length * 42 + 80);
      roller.style.height = (listH + 50) + 'px';
      arrow.style.transform = 'rotate(180deg)';
      btn.classList.add('open');
    } else {
      roller.style.height = '0';
      roller.classList.remove('open');
      arrow.style.transform = 'rotate(0deg)';
      btn.classList.remove('open');
    }
  }

  function renderRollerList() {
    const list = document.getElementById('roller-list');
    let players = [];
    if (activeRollerTab === 'starters') {
      players = State.starters.map(id => State.inventory.find(p => p.id === id)).filter(Boolean);
    } else if (activeRollerTab === 'reserves') {
      players = State.reserves.map(id => State.inventory.find(p => p.id === id)).filter(Boolean);
    } else {
      // Fodder = inventory not in starters/reserves
      const squadIds = [...State.starters, ...State.reserves];
      players = State.inventory.filter(p => !squadIds.includes(p.id));
    }

    list.innerHTML = players.length === 0
      ? `<div style="padding:20px;text-align:center;color:var(--text-3);font-size:11px;font-family:'Orbitron',monospace;">Không có cầu thủ</div>`
      : players.map(p => {
          const lvColor = p.level>=7?'#FF4400':p.level>=5?'#F59E0B':p.level>=3?'#3B82F6':'#666';
          const isSelected = p.uid === selectedPlayerUid;
          return `<div class="roller-row ${isSelected?'selected':''}" data-uid="${p.uid}">
            <span class="rr-pos">${p.position}</span>
            <div style="width:28px;height:28px;border-radius:4px;overflow:hidden;flex-shrink:0;">${renderMiniCardSVG(p,28,28)}</div>
            <span class="rr-name">${p.name}</span>
            <span class="rr-ovr" style="color:${p.cardAccent||'#00E5FF'}">${p.rating}</span>
            <span class="rr-level" style="background:${lvColor}33;color:${lvColor};border:1px solid ${lvColor}55;">${p.level}</span>
            <span class="rr-price">${Number(p.price).toLocaleString()}B</span>
          </div>`;
        }).join('');

    list.querySelectorAll('.roller-row').forEach(row => {
      row.addEventListener('click', () => {
        const uid = parseInt(row.dataset.uid);
        // Prevent selecting same as a fodder
        if (fodderUids.includes(uid)) { showToast('Cầu thủ này đang dùng làm phôi!'); return; }
        selectUpgradePlayer(uid);
        toggleRoller();
      });
    });
  }

  // ── SELECT PLAYER ─────────────────────────────────────────
  function selectUpgradePlayer(uid) {
    selectedPlayerUid = uid;
    const p = State.inventory.find(pl => pl.uid === uid);
    if (!p) return;

    // Card display
    const cardArea = document.getElementById('ug-card-display');
    document.getElementById('ug-card-placeholder').style.display = 'none';
    cardArea.style.display = 'block';
    cardArea.innerHTML = renderCardSVG(p, 128, 175);

    // Info
    document.getElementById('ug-no-player').style.display = 'none';
    document.getElementById('ug-player-info').style.display = 'block';
    document.getElementById('ug-pname').textContent  = p.name;
    document.getElementById('ug-plevel').textContent = p.level || 1;
    document.getElementById('ug-povr').textContent   = p.rating;
    document.getElementById('ug-ppos').textContent   = p.position;
    document.getElementById('ug-pspec').textContent  = p.spec || 0;
    document.getElementById('ug-ptrain').textContent = p.training || 0;
    document.getElementById('ug-pprice').textContent = Number(p.price).toLocaleString() + 'B';
    // Stars
    const stars = document.getElementById('ug-stars');
    const skill = Math.min(5, Math.max(1, Math.round((p.rating - 60) / 14)));
    stars.innerHTML = Array.from({length:5}, (_,i) =>
      `<span style="color:${i<skill?'#FFD700':'#333'};font-size:14px;">★</span>`
    ).join('');

    // Highlight selected row in table
    document.querySelectorAll('#ur-tbody tr').forEach(r => r.classList.remove('selected'));
    const row = document.querySelector(`#ur-tbody tr[data-uid="${uid}"]`);
    if (row) row.classList.add('selected');

    updateActionButtons();
  }

  // ── RIGHT TABLE ───────────────────────────────────────────
  function renderRightTable(fodderPickMode = false) {
    const tbody = document.getElementById('ur-tbody');
    const inv   = State.inventory;

    if (activeTab === 'buy') {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:30px;color:var(--text-3);font-family:'Orbitron',monospace;font-size:11px;">Shop mua cầu thủ sắp ra mắt!</td></tr>`;
      return;
    }
    if (activeTab === 'bulk') {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:30px;color:var(--text-3);font-family:'Orbitron',monospace;font-size:11px;">Mua hàng loạt sắp ra mắt!</td></tr>`;
      return;
    }

    if (inv.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:30px;color:var(--text-3);font-family:'Orbitron',monospace;font-size:11px;">
        Chưa có cầu thủ nào.<br><span style="color:var(--neon-green);">Mở gói thẻ để nhận cầu thủ!</span>
      </td></tr>`;
      return;
    }

    tbody.innerHTML = inv.map(p => {
      const lvColor    = p.level>=7?'#FF4400':p.level>=5?'#F59E0B':p.level>=3?'#3B82F6':'#555';
      const rarityColor= {legendary:'#9B59FF',epic:'#F59E0B',rare:'#3B82F6',uncommon:'#10B981'}[p.rarity]||'#3B82F6';
      const isFodder   = fodderUids.includes(p.uid);
      const isSelected = p.uid === selectedPlayerUid;
      const flag       = getFlag(p.flagCode || 'br');

      return `<tr data-uid="${p.uid}" class="${isSelected?'selected':''}" style="${isFodder?'opacity:0.45;':''}">
        <td>
          <div class="td-boost">
            ${[0,1,2,3].map(i=>`<div class="boost-bar${i<(p.boostCount||0)?' active':''}"></div>`).join('')}
          </div>
        </td>
        <td class="td-pos">${p.position}</td>
        <td>
          <div style="width:32px;height:32px;border-radius:4px;overflow:hidden;">${renderMiniCardSVG(p,32,32)}</div>
        </td>
        <td>
          <div class="td-name-wrap">
            <span class="td-flag">${flag}</span>
            <span class="td-name">${p.name}</span>
            <span class="td-badge" style="background:${rarityColor}22;color:${rarityColor};border:1px solid ${rarityColor}44;">${p.type||'CC'}</span>
          </div>
        </td>
        <td><span class="td-ovr" style="color:${p.cardAccent||'#00E5FF'}">${p.rating}</span></td>
        <td><span class="td-lv" style="background:${lvColor}33;border:1px solid ${lvColor}55;color:${lvColor};">${p.level||1}</span></td>
        <td><div class="td-check ${isSelected||isFodder?'checked':''}" data-uid="${p.uid}">✓</div></td>
        <td><span class="td-price">${Number(p.price).toLocaleString()}B</span></td>
        <td>
          ${fodderPickMode
            ? `<button class="btn btn-primary btn-sm" style="font-size:9px;padding:4px 10px;" data-add-fodder="${p.uid}">+Phôi</button>`
            : `<span class="td-action-icon" data-select="${p.uid}" title="Chọn nâng cấp">🎯</span>`
          }
        </td>
      </tr>`;
    }).join('');

    // Row click = select player
    tbody.querySelectorAll('tr[data-uid]').forEach(row => {
      row.addEventListener('click', e => {
        if (e.target.closest('[data-add-fodder]') || e.target.closest('.td-check')) return;
        const uid = parseInt(row.dataset.uid);
        if (fodderPickMode) { addFodder(uid); return; }
        if (fodderUids.includes(uid)) { showToast('Cầu thủ này đang làm phôi!'); return; }
        selectUpgradePlayer(uid);
      });
    });

    // Add fodder buttons
    tbody.querySelectorAll('[data-add-fodder]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        addFodder(parseInt(btn.dataset.addFodder));
      });
    });

    // Select icons
    tbody.querySelectorAll('[data-select]').forEach(icon => {
      icon.addEventListener('click', e => {
        e.stopPropagation();
        const uid = parseInt(icon.dataset.select);
        if (fodderUids.includes(uid)) { showToast('Cầu thủ này đang làm phôi!'); return; }
        selectUpgradePlayer(uid);
      });
    });
  }

  // ── FODDER ───────────────────────────────────────────────
  function addFodder(uid) {
    if (fodderUids.length >= 5) { showToast('Tối đa 5 cầu thủ phôi!'); return; }
    if (fodderUids.includes(uid)) { showToast('Cầu thủ này đã được chọn!'); return; }
    if (uid === selectedPlayerUid) { showToast('Không thể dùng cầu thủ đang nâng cấp làm phôi!'); return; }
    fodderUids.push(uid);
    selectedFodderSlot = null;
    renderFodderSlots();
    renderRightTable(false);
    updateActionButtons();
    showToast('Đã thêm cầu thủ phôi ✓');
  }

  function removeFodder(slotIdx) {
    if (fodderUids[slotIdx] !== undefined) {
      fodderUids.splice(slotIdx, 1);
      renderFodderSlots();
      renderRightTable(false);
      updateActionButtons();
    }
  }

  function renderFodderSlots() {
    fodderUids.forEach((uid, i) => {
      const slot = document.getElementById('fodder-slot-' + i);
      const mini = document.getElementById('fodder-mini-' + i);
      const p    = State.inventory.find(pl => pl.uid === uid);
      if (!p) return;
      slot.classList.add('filled');
      mini.innerHTML = `
        <div style="width:100%;height:100%;background:${p.cardColor};border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;">
          ${renderMiniCardSVG(p, 60, 80)}
        </div>
        <div class="fcm-rating" style="position:absolute;top:2px;left:4px;color:white;font-family:'Bebas Neue',cursive;font-size:16px;text-shadow:0 0 6px #000;">${p.rating}</div>
        <div class="fcm-name" style="position:absolute;bottom:2px;left:0;right:0;font-size:7px;color:rgba(255,255,255,.8);text-align:center;text-shadow:0 0 4px #000;">${p.name.split(' ').pop()}</div>
      `;
    });
    // Clear empty slots
    for (let i = fodderUids.length; i < 5; i++) {
      const slot = document.getElementById('fodder-slot-' + i);
      const mini = document.getElementById('fodder-mini-' + i);
      if (slot) slot.classList.remove('filled');
      if (mini) mini.innerHTML = '';
    }
    document.getElementById('ur-used').textContent = fodderUids.length;
    document.getElementById('ug-ncap-count').textContent = fodderUids.length;
  }

  // ── ACTION BUTTONS ────────────────────────────────────────
  function updateActionButtons() {
    const canUpgrade = selectedPlayerUid !== null && fodderUids.length > 0;
    document.getElementById('ug-upgrade-btn').disabled = !canUpgrade;
    document.getElementById('ur-confirm-btn').disabled = !canUpgrade;
    document.getElementById('ur-next-btn').disabled    = !canUpgrade;
  }

  // ── CONFIRM MODAL ─────────────────────────────────────────
  function openConfirm() {
    if (!selectedPlayerUid || fodderUids.length === 0) return;
    const p        = State.inventory.find(pl => pl.uid === selectedPlayerUid);
    if (!p) return;
    const fodderTotal = fodderUids.reduce((sum, uid) => {
      const f = State.inventory.find(pl => pl.uid === uid);
      return sum + (f ? f.price : 0);
    }, 0);
    const predicted = Number(p.price) * 10;
    document.getElementById('confirm-card-preview').innerHTML = renderCardSVG(p, 130, 178);
    document.getElementById('confirm-name').textContent  = p.name;
    document.getElementById('confirm-cur').textContent   = Number(p.price).toLocaleString() + 'B';
    document.getElementById('confirm-pred').textContent  = predicted.toLocaleString() + 'B';
    document.getElementById('confirm-cost').textContent  = fodderTotal.toLocaleString() + 'B';
    document.getElementById('confirm-note').textContent  =
      `Tỉ lệ thành công: ${successRate}%. Bạn có muốn tiếp tục không?`;
    document.getElementById('confirm-modal').classList.add('active');
  }

  // ── DO UPGRADE ────────────────────────────────────────────
  function doUpgrade() {
    document.getElementById('confirm-modal').classList.remove('active');
    const result = State.upgradePlayer(selectedPlayerUid, fodderUids, successRate);
    fodderUids = [];
    selectedPlayerUid = null;

    // Show result
    const el = document.getElementById('upgrade-result');
    el.classList.add('active');
    const p = result.player;

    if (result.success) {
      document.getElementById('ur-result-title').textContent = '🎉 NÂNG CẤP THÀNH CÔNG!';
      document.getElementById('ur-result-title').style.color = '#00FF88';
      document.getElementById('ur-result-sub').textContent   = `${p.name} đã lên Lv.${p.level}!`;
      // Fireworks
      if (window._fwSys) window._fwSys.start();
    } else {
      document.getElementById('ur-result-title').textContent = '💔 NÂNG CẤP THẤT BẠI';
      document.getElementById('ur-result-title').style.color = '#FF5555';
      document.getElementById('ur-result-sub').textContent   = 'Cầu thủ phôi đã bị tiêu hao.';
    }

    document.getElementById('ur-result-card').innerHTML = renderCardSVG(p, 180, 248);
    document.getElementById('ur-result-stats').innerHTML = `
      <div class="ur-stat"><div class="sv" style="color:${result.success?'#00FF88':'#FF5555'}">${p.rating}</div><div class="sl">OVR</div></div>
      <div class="ur-stat"><div class="sv">${p.level}</div><div class="sl">CẤP</div></div>
      <div class="ur-stat"><div class="sv" style="color:${result.success?'#00FF88':'#FF5555'}">${result.success?'+1':'0'}</div><div class="sl">KẾT QUẢ</div></div>
    `;
    showToast(result.success ? '🏆 Nâng cấp thành công! Fan đã tăng.' : '💔 Nâng cấp thất bại.');
  }

  // ── REFRESH ALL ───────────────────────────────────────────
  function refreshAll() {
    // Update currency display
    document.getElementById('ug-gold').textContent = Number(State.gold).toLocaleString();
    document.getElementById('ug-vp').textContent   = Number(State.vp).toLocaleString();
    renderRightTable(false);
    renderFodderSlots();
    updateActionButtons();
  }

  // ── HELPERS ───────────────────────────────────────────────
  function renderMiniCardSVG(p, w, h) {
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${w}" height="${h}" rx="3" fill="${p.cardColor||'#001A50'}"/>
      <rect width="${w}" height="${h}" rx="3" fill="none" stroke="${p.cardAccent||'#FFD700'}" stroke-width=".8" stroke-opacity=".5"/>
      <text x="${w/2}" y="${h*.55}" font-family="'Bebas Neue',cursive" font-size="${w*.35}" fill="white" text-anchor="middle" dominant-baseline="middle">${p.rating}</text>
      <text x="${w/2}" y="${h*.82}" font-family="Orbitron,monospace" font-size="${w*.18}" fill="${p.cardAccent||'#FFD700'}" text-anchor="middle">${p.position}</text>
    </svg>`;
  }

  return { init, refreshAll };
})();
