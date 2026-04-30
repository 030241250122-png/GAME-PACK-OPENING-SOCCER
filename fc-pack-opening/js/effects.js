// ============================================================
// js/effects.js – Confetti, Fireworks, Stage lights
// ============================================================

class ConfettiSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx    = this.canvas && this.canvas.getContext('2d');
    this.parts  = [];
    this.af     = null;
    this.running = false;
    if (this.canvas) {
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
  }
  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  start(rarity = 'rare') {
    if (!this.ctx) return;
    this.running = true;
    this.parts   = [];
    this.burst(rarity);
    if (rarity === 'legendary' || rarity === 'epic') {
      this.interval = setInterval(() => { if (this.running) this.burst(rarity); }, 900);
    }
    this.animate();
  }
  stop() {
    this.running = false;
    clearInterval(this.interval);
    if (this.af) cancelAnimationFrame(this.af);
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
  burst(rarity) {
    const COLORS = {
      legendary: ['#9B59FF','#7A3FD0','#FFD700','#FFC000','#E040FB','#FFFFFF'],
      epic:      ['#F59E0B','#D97706','#FCD34D','#FF8C00','#FFFFFF','#FF6B6B'],
      rare:      ['#3B82F6','#1D4ED8','#60A5FA','#00E5FF','#FFFFFF'],
      uncommon:  ['#10B981','#059669','#34D399','#FFFFFF','#6EE7B7'],
    };
    const cols  = COLORS[rarity] || COLORS.rare;
    const count = rarity === 'legendary' ? 90 : rarity === 'epic' ? 60 : 35;
    const cx    = this.canvas.width / 2;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      const type  = ['rect','circle','star','ribbon'][Math.floor(Math.random() * 4)];
      this.parts.push({
        x: cx + (Math.random() - 0.5) * this.canvas.width * 0.6,
        y: this.canvas.height * 0.3,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: -8 - Math.random() * 11,
        gravity: 0.28 + Math.random() * 0.2,
        color: cols[Math.floor(Math.random() * cols.length)],
        size: 4 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        rotV: (Math.random() - 0.5) * 0.28,
        opacity: 1,
        decay: 0.007 + Math.random() * 0.009,
        type,
        wob: Math.random() * Math.PI * 2,
        wobV: (Math.random() - 0.5) * 0.1,
      });
    }
    // Star bursts for legendary
    if (rarity === 'legendary') {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        this.parts.push({
          x: cx, y: this.canvas.height * 0.38,
          vx: Math.cos(a) * (6 + Math.random() * 8),
          vy: Math.sin(a) * (6 + Math.random() * 8) - 4,
          gravity: 0.12, color: '#FFD700',
          size: 6 + Math.random() * 7,
          rot: 0, rotV: 0.12, opacity: 1, decay: 0.005, type: 'star',
          wob: 0, wobV: 0,
        });
      }
    }
  }
  animate() {
    if (!this.running && this.parts.length === 0) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.parts = this.parts.filter(p => p.opacity > 0.02);
    for (const p of this.parts) {
      p.x  += p.vx;
      p.y  += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.991;
      p.rot += p.rotV;
      p.wob += p.wobV;
      p.x  += Math.sin(p.wob) * 0.5;
      p.opacity -= p.decay;
      if (p.y > this.canvas.height + 20) continue;
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.opacity);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.rot);
      this.ctx.fillStyle = p.color;
      if (p.type === 'rect') {
        this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.type === 'circle') {
        this.ctx.beginPath(); this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); this.ctx.fill();
      } else if (p.type === 'star') {
        this._star(p.size);
      } else if (p.type === 'ribbon') {
        this.ctx.fillRect(-p.size / 2, -p.size / 6, p.size, p.size / 3);
        this.ctx.fillStyle = p.color + 'AA';
        this.ctx.fillRect(-p.size / 2, p.size / 6, p.size, p.size / 5);
      }
      this.ctx.restore();
    }
    this.af = requestAnimationFrame(() => this.animate());
  }
  _star(size) {
    const pts = 5, outer = size, inner = size * 0.4;
    this.ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / pts - Math.PI / 2;
      if (i === 0) this.ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else          this.ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    this.ctx.closePath(); this.ctx.fill();
  }
}

// ── Upgrade result fireworks ──────────────────────────────────
class FireworkSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx    = this.canvas && this.canvas.getContext('2d');
    this.particles = [];
    this.af     = null;
    if (this.canvas) {
      this.canvas.width  = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
  }
  start() {
    if (!this.ctx) return;
    this.particles = [];
    this.running   = true;
    this.launchInterval = setInterval(() => this.launch(), 350);
    this.animate();
    setTimeout(() => this.stop(), 3500);
  }
  stop() {
    this.running = false;
    clearInterval(this.launchInterval);
    if (this.af) cancelAnimationFrame(this.af);
    if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
  launch() {
    const W = this.canvas.width, H = this.canvas.height;
    const x = W * (0.2 + Math.random() * 0.6);
    const y = H * (0.15 + Math.random() * 0.45);
    const PALETTES = [
      ['#FF4444','#FF8888','#FFAAAA'],
      ['#FFD700','#FFA500','#FFFFFF'],
      ['#00FF88','#00CCAA','#88FFCC'],
      ['#9B59FF','#CC88FF','#FFFFFF'],
      ['#00E5FF','#0088FF','#FFFFFF'],
    ];
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const count = 55 + Math.floor(Math.random() * 35);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const s = 3 + Math.random() * 7;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        gravity: 0.09 + Math.random() * 0.06,
        color: pal[Math.floor(Math.random() * pal.length)],
        size: 2 + Math.random() * 4,
        opacity: 1, decay: 0.014 + Math.random() * 0.012,
        trail: [],
      });
    }
  }
  animate() {
    if (!this.running && this.particles.length === 0) return;
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.particles = this.particles.filter(p => p.opacity > 0.03);
    for (const p of this.particles) {
      p.trail.push({ x: p.x, y: p.y, o: p.opacity });
      if (p.trail.length > 6) p.trail.shift();
      // Trail
      for (let i = 0; i < p.trail.length; i++) {
        const t = p.trail[i];
        ctx.globalAlpha = (t.o * i / p.trail.length) * 0.5;
        ctx.fillStyle   = p.color;
        ctx.beginPath(); ctx.arc(t.x, t.y, p.size * 0.5, 0, Math.PI * 2); ctx.fill();
      }
      p.x  += p.vx; p.y += p.vy; p.vy += p.gravity;
      p.vx *= 0.97; p.opacity -= p.decay;
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle   = p.color;
      ctx.shadowBlur  = 6; ctx.shadowColor = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur  = 0;
    }
    ctx.globalAlpha = 1;
    this.af = requestAnimationFrame(() => this.animate());
  }
}

// ── Stage canvas: trusses, lights, smoke, podium ─────────────
class StageRenderer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx    = this.canvas && this.canvas.getContext('2d');
    this.t      = 0;
    this.af     = null;
    this.player = null;
  }
  start(player) {
    this.player = player;
    this.t = 0;
    if (this.canvas) {
      this.canvas.width  = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }
    this.animate();
  }
  stop() { if (this.af) cancelAnimationFrame(this.af); }
  animate() {
    this.t++;
    this.draw();
    this.af = requestAnimationFrame(() => this.animate());
  }
  draw() {
    const { ctx, canvas, t, player } = this;
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Stadium BG
    const bg = ctx.createRadialGradient(W/2, H*0.8, 0, W/2, H*0.8, Math.max(W,H));
    const rarity = player?.rarity || 'rare';
    const bgColors = {
      legendary: ['#2A1040','#18082A','#08030F'],
      epic:      ['#3D2800','#261A00','#080400'],
      rare:      ['#001A3A','#000D1F','#010408'],
      uncommon:  ['#001A10','#000D08','#020403'],
    };
    const [c1,c2,c3] = bgColors[rarity] || bgColors.rare;
    bg.addColorStop(0, c1); bg.addColorStop(0.5, c2); bg.addColorStop(1, c3);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Grass floor
    const floorY = H * 0.63;
    const grassGrad = ctx.createLinearGradient(0, floorY, 0, H);
    grassGrad.addColorStop(0, '#1a3a1a'); grassGrad.addColorStop(1, '#0d200d');
    ctx.fillStyle = grassGrad; ctx.fillRect(0, floorY, W, H - floorY);
    // Grass lines
    ctx.save();
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent';
      ctx.fillRect(0, floorY + i * ((H - floorY) / 10), W, (H - floorY) / 10);
    }
    ctx.restore();

    // Backdrop panels (stadium LED screens)
    const panelY = H * 0.22;
    const panelH = H * 0.41;
    const panelAccent = player?.cardAccent || '#FFD700';
    const panelBg     = player?.cardColor  || '#001A3A';
    // Left panel
    ctx.save();
    const panelGrad = ctx.createLinearGradient(W*0.05, 0, W*0.42, 0);
    panelGrad.addColorStop(0, panelBg); panelGrad.addColorStop(1, panelBg+'AA');
    ctx.fillStyle = panelGrad;
    ctx.beginPath();
    ctx.moveTo(W*0.05, panelY); ctx.lineTo(W*0.42, panelY);
    ctx.lineTo(W*0.42, panelY+panelH); ctx.lineTo(W*0.05, panelY+panelH);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = panelAccent+'44'; ctx.lineWidth = 1.5; ctx.stroke();
    // Hex pattern on panel
    ctx.globalAlpha = 0.06;
    for (let r=0;r<4;r++) for (let c=0;c<5;c++) {
      const hx = W*0.05 + c*70 + (r%2)*35;
      const hy = panelY + r*55 + 10;
      ctx.beginPath();
      for(let v=0;v<6;v++){const a=v*Math.PI/3;ctx.lineTo(hx+28*Math.cos(a),hy+28*Math.sin(a));}
      ctx.closePath(); ctx.strokeStyle = panelAccent; ctx.lineWidth=1; ctx.stroke();
    }
    ctx.restore();
    // Right panel mirror
    ctx.save();
    const panelGrad2 = ctx.createLinearGradient(W*0.58, 0, W*0.95, 0);
    panelGrad2.addColorStop(0, panelBg+'AA'); panelGrad2.addColorStop(1, panelBg);
    ctx.fillStyle = panelGrad2;
    ctx.beginPath();
    ctx.moveTo(W*0.58, panelY); ctx.lineTo(W*0.95, panelY);
    ctx.lineTo(W*0.95, panelY+panelH); ctx.lineTo(W*0.58, panelY+panelH);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = panelAccent+'44'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.restore();

    // Truss / overhead rig
    const trussY = H * 0.21;
    ctx.save();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W*0.04, trussY); ctx.lineTo(W*0.96, trussY); ctx.stroke();
    ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) {
      const lx = W*(0.06 + i*0.09);
      ctx.beginPath(); ctx.moveTo(lx, trussY); ctx.lineTo(lx, trussY-14); ctx.stroke();
    }
    // Light spots on truss
    const lightPositions = [0.08,0.18,0.28,0.38,0.48,0.58,0.68,0.78,0.88,0.95];
    lightPositions.forEach((lp, i) => {
      const lx = W * lp;
      const pulse = 0.7 + 0.3 * Math.sin(t * 0.06 + i * 0.7);
      // Light bulb
      ctx.beginPath(); ctx.arc(lx, trussY, 7, 0, Math.PI*2);
      ctx.fillStyle = `rgba(255,240,160,${pulse})`; ctx.fill();
      ctx.shadowBlur = 12; ctx.shadowColor = 'rgba(255,220,100,0.8)'; ctx.fill();
      ctx.shadowBlur = 0;
      // Light beam
      const beamAngle = Math.sin(t * 0.025 + i * 0.8) * 0.35;
      const bx2 = lx + Math.sin(beamAngle) * panelH * 1.2;
      const by2 = trussY + panelH * 1.2;
      const beam = ctx.createLinearGradient(lx, trussY, bx2, by2);
      beam.addColorStop(0, `rgba(255,240,160,${0.12 * pulse})`);
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lx-8, trussY); ctx.lineTo(bx2-70, by2); ctx.lineTo(bx2+70, by2); ctx.lineTo(lx+8, trussY);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();

    // Smoke / fog at floor level
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const sx  = W * (0.05 + ((t * 0.3 + i * 130) % 1000) / 1000 * 0.9);
      const sy  = floorY + 10;
      const r   = 80 + i * 15;
      const fog = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
      fog.addColorStop(0, `rgba(200,220,200,${0.08 - i*0.007})`);
      fog.addColorStop(1, 'transparent');
      ctx.fillStyle = fog;
      ctx.beginPath(); ctx.ellipse(sx, sy, r * 2, r * 0.4, 0, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();

    // Pyro fire at sides
    this._fire(ctx, W*0.06, floorY, t, player?.rarity);
    this._fire(ctx, W*0.94, floorY, t, player?.rarity);

    // Confetti rain (small dots from top)
    if (t < 120) {
      ctx.save();
      const confColors = ['#FFD700','#FF4444','#00FF88','#9B59FF','#00E5FF','#FFFFFF'];
      for (let i = 0; i < 15; i++) {
        const cx2 = ((t*3+i*77)%W);
        const cy2 = ((t*2+i*111)%H)*0.6;
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = confColors[i%confColors.length];
        ctx.fillRect(cx2, cy2, 4, 8);
      }
      ctx.restore();
    }
  }

  _fire(ctx, x, baseY, t, rarity) {
    for (let l = 0; l < 6; l++) {
      const hw = 16 + l * 7;
      const hh = 70 + l * 22 + Math.sin(t*0.25+l*1.1)*12;
      const hx = x + Math.sin(t*0.18+l*1.4)*9;
      const hy = baseY;
      const fg = ctx.createRadialGradient(hx, hy, 0, hx, hy - hh*0.4, hh);
      if (rarity === 'legendary') {
        fg.addColorStop(0,'#FF00FF'); fg.addColorStop(0.2,'#AA00FF');
        fg.addColorStop(0.5,'#FF6600'); fg.addColorStop(0.8,'#FFCC00');
      } else if (rarity === 'epic') {
        fg.addColorStop(0,'#FFCC00'); fg.addColorStop(0.3,'#FF8800');
        fg.addColorStop(0.6,'#FF4400'); fg.addColorStop(1,'rgba(255,100,0,0)');
      } else {
        fg.addColorStop(0,'#FF4400'); fg.addColorStop(0.3,'#FF8800');
        fg.addColorStop(0.7,'#FFCC00'); fg.addColorStop(1,'rgba(255,200,0,0)');
      }
      ctx.fillStyle = fg;
      ctx.globalAlpha = 0.55 - l*0.07;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.bezierCurveTo(hx+hw, hy-hh*.3, hx+hw*.5, hy-hh*.7, hx+hw*.2, hy-hh);
      ctx.bezierCurveTo(hx, hy-hh*.85, hx-hw*.2, hy-hh, hx-hw*.5, hy-hh*.7);
      ctx.bezierCurveTo(hx-hw, hy-hh*.3, hx, hy, hx, hy);
      ctx.fill();
    }
    // Embers
    for (let e = 0; e < 8; e++) {
      const ex = x + Math.sin(t*0.3+e*45)*25;
      const ey = baseY - ((t*2.5+e*40)%120) - 10;
      const ea = 1 - ((t*2.5+e*40)%120)/120;
      ctx.globalAlpha = ea * 0.9;
      ctx.fillStyle = '#FF9900';
      ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
