// ============================================================
// js/main.js – App controller, screen switching, init
// ============================================================

// Global screen switcher
function switchScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
    s.style.opacity = '0';
  });
  // Update nav
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  const navTab = document.querySelector(`.nav-tab[data-screen="${name}"]`);
  if (navTab) navTab.classList.add('active');

  const target = document.getElementById(name + '-screen');
  if (!target) return;
  target.style.display = 'flex';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      target.classList.add('active');
      target.style.opacity = '1';
    });
  });
}

// Global toast
function showToast(msg, duration = 2800) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), duration);
}

// ── MAIN INIT ─────────────────────────────────────────────────
async function main() {
  // Load data
  await State.load();

  // Init each screen
  ShopScreen.init();
  RevealScreen.init();
  UpgradeScreen.init();

  // Init firework system for upgrade result
  window._fwSys = new FireworkSystem('ur-firework-canvas');

  // Nav tabs
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const screen = tab.dataset.screen;
      switchScreen(screen);
      if (screen === 'upgrade') UpgradeScreen.refreshAll();
      if (screen === 'pack')    ShopScreen.updateCurrency();
    });
  });

  // Start on pack screen
  switchScreen('pack');

  // Update currency displays
  ShopScreen.updateCurrency();
}

document.addEventListener('DOMContentLoaded', main);
