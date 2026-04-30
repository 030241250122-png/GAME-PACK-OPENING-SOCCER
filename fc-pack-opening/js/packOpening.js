// ============================================================
// js/packOpening.js – Tunnel + Reveal sequence
// ============================================================

class PackSequence {
  constructor() {
    this.canvas = document.getElementById('seq-canvas');
    this.ctx    = this.canvas.getContext('2d');
    this.af     = null;
    this.t      = 0;
    this.phase  = 'tunnel'; // tunnel | flash | goldtunnel | flag | pos | club | reveal
    this.phaseT = 0;
    this.player = null;
    this.onDone = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.W = this.canvas.width;
    this.H = this.canvas.height;
    this.cx = this.W / 2;
    this.cy = this.H / 2;
  }

  start(player, onDone) {
    this.player = player;
    this.onDone = onDone;
    this.t      = 0;
    this.phaseT = 0;
    this.phase  = 'tunnel';
    this.canvas.classList.add('active');
    this.loop();
  }

  stop() {
    if (this.af) cancelAnimationFrame(this.af);
    this.canvas.classList.remove('active');
  }

  loop() {
    this.t++;
    this.phaseT++;
    this.draw();
    this.checkPhase();
    this.af = requestAnimationFrame(() => this.loop());
  }

  checkPhase() {
    const phases = {
      cardDissolve:  90,
      emptyZoom:     60,
      fireSequence:  60,
      flagReveal:    120,
      posReveal:     100,
      clubReveal:    100,
      reveal:        0
    };
    const dur = phases[this.phase];
    if (dur && this.phaseT >= dur) {
      this.nextPhase();
    }
  }

  nextPhase() {
    const order = ['cardDissolve','emptyZoom','fireSequence','flagReveal','posReveal','clubReveal','reveal'];
    const idx   = order.indexOf(this.phase);
    if (idx < order.length - 1) {
      this.phase  = order[idx + 1];
      this.phaseT = 0;
    } else {
      this.stop();
      if (this.onDone) this.onDone();
    }
  }

  draw() {
    const { ctx, W, H } = this;
    ctx.clearRect(0, 0, W, H);

    switch (this.phase) {
      case 'cardDissolve':    this.drawCardDissolve();   break;
      case 'emptyZoom':       this.drawEmptyZoom();      break;
      case 'fireSequence':    this.drawFireSequence();   break;
      case 'flagReveal':      this.drawFlagReveal();     break;
      case 'posReveal':       this.drawPositionReveal(); break;
      case 'clubReveal':      this.drawClubReveal();     break;
    }
  }

  // ── CARD DISSOLVE (Spread & Disappear) ─────────────────────
  drawCardDissolve() {
    const { ctx, W, H, cx, cy, phaseT: t } = this;
    // Dark bg
    ctx.fillStyle = '#050A10';
    ctx.fillRect(0, 0, W, H);

    const progress = Math.min(1, t / 90);
    
    // Card particles spreading outward (reduced for performance)
    const particleCount = 16;
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = 80 + progress * 280;
      const px = cx + Math.cos(angle) * distance;
      const py = cy + Math.sin(angle) * distance;
      
      // Fade out as spreads
      const alpha = Math.max(0, 1 - progress * 1.2);
      
      // Draw particle (simpler for performance)
      ctx.fillStyle = `rgba(0,229,255,${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + progress * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // HUD dim out
    const hudAlpha = 1 - progress * 0.7;
    ctx.globalAlpha = hudAlpha;
    this._drawHUD();
    ctx.globalAlpha = 1;
  }

  // ── EMPTY ZOOM (Camera zoom into empty space) ──────────────
  drawEmptyZoom() {
    const { ctx, W, H, cx, cy, phaseT: t } = this;
    const progress = t / 60;
    
    // Stadium background zooming in
    this._drawStadiumBg(t * 2);
    
    // Zoom effect - simple fade in darkness
    const fadeAlpha = progress * 0.2;
    ctx.fillStyle = `rgba(0,0,0,${fadeAlpha})`;
    ctx.fillRect(0, 0, W, H);
    
    this._drawHUD();
  }

  // ── FIRE SEQUENCE ──────────────────────────────────────────
  drawFireSequence() {
    const { ctx, W, H, cx, cy, phaseT: t } = this;
    const progress = t / 60;
    
    this._drawStadiumBg(t * 2 + 60);
    
    // Fire effect alpha (full intensity for ~1 second)
    const fireAlpha = progress < 0.85 ? 0.8 : Math.max(0, 1 - (progress - 0.85) / 0.15) * 0.8;
    
    // Ceiling fire (center top) - simplified
    this._drawFire(cx, H * 0.2, fireAlpha, t);
    
    // Side fires - simplified
    this._drawFire(W * 0.12, H * 0.45, fireAlpha * 0.8, t);
    this._drawFire(W * 0.88, H * 0.45, fireAlpha * 0.8, t);
    
    this._drawHUD();
  }

  // ── FLAG REVEAL ───────────────────────────────────────────
  drawFlagReveal() {
    const { ctx, W, H, cx, cy, phaseT: t, player } = this;
    const p   = t / 120;
    const fc  = this._getFlagColors(player?.flagCode || 'br');

    // Stadium bg
    this._drawStadiumBg(t * 2 + 120);

    // Flag appear: 0-0.4, exist: 0.4-0.85, disappear: 0.85-1
    let fa;
    if (p < 0.4) fa = p / 0.4;
    else if (p > 0.85) fa = (1 - p) / 0.15;
    else fa = 1;

    ctx.save();
    ctx.globalAlpha = fa;

    const fw = Math.min(W * 0.5, 380);
    const fh = fw * 0.62;
    const fx = cx - fw / 2, fy = cy - fh / 2;

    // Draw flag 
    this._drawFlag(player?.flagCode || 'br', fx, fy, fw, fh, t);

    // Flag label
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    this._roundRectFill(ctx, cx - 90, fy + fh + 12, 180, 28, 5);
    ctx.fillStyle = '#fff';
    ctx.font = "bold 16px 'Rajdhani', sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(player?.nationality || '', cx, fy + fh + 26);
    ctx.restore();

    // Country emoji
    if (p > 0.1 && p < 0.9) {
      const emojiAlpha = fa;
      ctx.save(); ctx.globalAlpha = emojiAlpha;
      ctx.font = `${70 + Math.sin(t * 0.15) * 3}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(this._getFlag(player?.flagCode || 'br'), cx, cy - fh / 2 - 50);
      ctx.restore();
    }

    this._drawHUD();
  }

  // ── POSITION REVEAL ───────────────────────────────────────
  drawPositionReveal() {
    const { ctx, W, H, cx, cy, phaseT: t, player } = this;
    const p = t / 100;
    this._drawStadiumBg(t * 2 + 220);

    // Smooth appear/disappear
    let fa;
    if (p < 0.4) fa = p / 0.4;
    else if (p > 0.85) fa = (1 - p) / 0.15;
    else fa = 1;

    ctx.save(); ctx.globalAlpha = fa;

    // Position badge
    const bw = 240, bh = 100;
    const bx = cx - bw / 2, by = cy - bh / 2;

    // Badge bg
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    this._roundRectFill(ctx, bx, by, bw, bh, 12);
    ctx.strokeStyle = player?.cardAccent || '#FFD700';
    ctx.lineWidth = 2;
    this._roundRectStroke(ctx, bx, by, bw, bh, 12);

    // Position text
    ctx.fillStyle = player?.cardAccent || '#FFD700';
    ctx.font = `bold 60px 'Bebas Neue', cursive`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(player?.position || 'ST', cx, cy);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = `12px 'Orbitron', monospace`;
    ctx.fillText('VỊ TRÍ', cx, cy + 40);

    ctx.restore();
    this._drawHUD();
  }

  // ── CLUB REVEAL ───────────────────────────────────────────
  drawClubReveal() {
    const { ctx, W, H, cx, cy, phaseT: t, player } = this;
    const p = t / 100;
    this._drawStadiumBg(t * 2 + 320);

    // Smooth appear/disappear
    let fa;
    if (p < 0.4) fa = p / 0.4;
    else if (p > 0.85) fa = (1 - p) / 0.15;
    else fa = 1;

    ctx.save(); ctx.globalAlpha = fa;

    // Club badge
    const r = Math.min(W * 0.14, 90);

    // Circle
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    cg.addColorStop(0, player?.cardColor || '#0A1580');
    cg.addColorStop(1, player?.cardColor2 || '#050A30');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = player?.clubColor || '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Club abbr
    ctx.fillStyle = player?.clubColor || '#FFFFFF';
    ctx.font = `bold ${r * 0.45}px 'Bebas Neue', cursive`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(player?.clubAbbr || 'MUN', cx, cy);

    // Club name below
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = `bold 14px 'Rajdhani', sans-serif`;
    ctx.fillText(player?.club || 'Club', cx, cy + r + 18);

    ctx.restore();
    this._drawHUD();
  }

  // ── HELPERS ───────────────────────────────────────────────
  _drawHUD() {
    const { ctx, W, player } = this;
    ctx.save();
    // Pack name top-left
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = "600 15px 'Rajdhani', sans-serif";
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const pack = State?.currentPack;
    if (pack) ctx.fillText(pack.name, 16, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.font = "11px 'Rajdhani'";
    ctx.fillText('Kiểm tra kết quả', 16, 33);
    // Qty top-right
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = "10px 'Orbitron'";
    ctx.fillText('Số vật phẩm sở hữu', W - 14, 14);
    ctx.fillStyle = '#00E5FF';
    ctx.font = "bold 22px 'Orbitron'";
    ctx.fillText(`SL:${pack?.qty||1}`, W - 14, 28);
    // Skip hint
    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = "10px 'Orbitron'";
    ctx.fillText('⬛ Bỏ qua', W - 14, this.H - 14);
    ctx.restore();
  }

  _drawSidePanel(x1, x2, bg, c1, c2, t, flip = false) {
    const { ctx, H } = this;
    ctx.save();
    const grad = ctx.createLinearGradient(x1, 0, x2, 0);
    if (!flip) { grad.addColorStop(0, bg); grad.addColorStop(1, bg + '88'); }
    else        { grad.addColorStop(0, bg + '88'); grad.addColorStop(1, bg); }
    ctx.fillStyle = grad; ctx.fillRect(x1, 0, x2 - x1, H);
    // Border glow
    const bx = flip ? x1 : x2;
    ctx.shadowBlur = 20; ctx.shadowColor = c1;
    ctx.strokeStyle = c1; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, H); ctx.stroke();
    // Vertical text
    ctx.save();
    ctx.translate((x1 + x2) / 2, H / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = c1; ctx.globalAlpha = 0.25;
    ctx.font = "bold 13px 'Orbitron', monospace";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('⚽ FC ONLINE', 0, 0);
    ctx.restore();
    // Arrow hints
    ctx.fillStyle = c1; ctx.globalAlpha = 0.3 + Math.sin(t * 0.1) * 0.15;
    const ax = flip ? x1 + (x2 - x1) * 0.3 : x2 - (x2 - x1) * 0.3;
    const ay = H / 2;
    const arrowDir = flip ? -1 : 1;
    ctx.font = `20px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(flip ? '◀' : '▶', ax, ay);
    ctx.restore();
  }

  _drawTunnelLines(c1, c2, speed, count, t) {
    const { ctx, cx, cy, W, H } = this;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const sx = cx + Math.cos(angle) * W * 0.85;
      const sy = cy + Math.sin(angle) * H * 0.85;
      const prog = ((t * 0.032 + i * (1 / count)) % 1);
      const lp = 1 - prog;
      const lx1 = cx + (sx - cx) * lp;
      const ly1 = cy + (sy - cy) * lp;
      const lx2 = cx + (sx - cx) * Math.max(0, lp - 0.14);
      const ly2 = cy + (sy - cy) * Math.max(0, lp - 0.14);
      const a = lp < 0.5 ? lp * 2 : (1 - lp) * 2;
      const lg = ctx.createLinearGradient(lx2, ly2, lx1, ly1);
      lg.addColorStop(0, `${c1}${Math.floor(a * 255).toString(16).padStart(2,'0')}`);
      lg.addColorStop(1, `${c2}${Math.floor(a * 80).toString(16).padStart(2,'0')}`);
      ctx.strokeStyle = lg; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke();
    }
    ctx.restore();
  }

  _drawFloorLines(color, t, speed) {
    const { ctx, cx, cy, W, H } = this;
    ctx.save();
    const baseY = cy + H * 0.12;
    for (let i = 0; i < 6; i++) {
      const zo  = ((speed * 0.35 + i * (H / 6)) % H) * 0.85;
      const yp  = baseY + zo * 0.45;
      if (yp > H) continue;
      const a = 0.15 + (zo / H) * 0.55;
      ctx.strokeStyle = `${color}${Math.floor(a * 255).toString(16).padStart(2,'0')}`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, yp); ctx.lineTo(W, yp); ctx.stroke();
    }
    ctx.restore();
  }

  _drawFire(x, y, alpha, t) {
    const { ctx } = this;
    ctx.save();
    const flames = 3;
    for (let i = 0; i < flames; i++) {
      const hw  = 10 + i * 4;
      const hh  = 50 + i * 15 + Math.sin(t * 0.3 + i) * 12;
      const hx  = x + Math.sin(t * 0.2 + i * 1.2) * 6;
      const hy  = y;
      const fg  = ctx.createRadialGradient(hx, hy, 0, hx, hy - hh * 0.5, hh);
      const cs  = ['#FF2200','#FF6600','#FF9900','rgba(255,220,0,0)'];
      const stops = [0, 0.33, 0.67, 1];
      cs.forEach((c, idx) => fg.addColorStop(stops[idx], c));
      ctx.fillStyle = fg;
      ctx.globalAlpha = alpha * (0.6 - i * 0.1);
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo(hx + hw, hy - hh * 0.5, hx + hw * 0.3, hy - hh);
      ctx.quadraticCurveTo(hx, hy - hh * 0.7, hx - hw * 0.3, hy - hh);
      ctx.quadraticCurveTo(hx - hw, hy - hh * 0.5, hx, hy);
      ctx.fill();
    }
    // Fewer ember particles
    for (let i = 0; i < 3; i++) {
      const ex = x + Math.sin(t * 0.4 + i * 45) * 15;
      const ey = y - (((t * 2 + i * 30) % 80) + 10);
      ctx.globalAlpha = alpha * (1 - ((t * 2 + i * 30) % 80) / 80) * 0.6;
      ctx.fillStyle = '#FF8800';
      ctx.beginPath(); ctx.arc(ex, ey, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawStadiumBg(t) {
    const { ctx, W, H, cx, cy } = this;
    // Stadium warm ambient
    const bg = ctx.createRadialGradient(cx, H * 0.7, 0, cx, H * 0.7, Math.max(W, H));
    bg.addColorStop(0, '#3D2800');
    bg.addColorStop(0.4, '#1A0D00');
    bg.addColorStop(1, '#050A10');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Floor
    ctx.fillStyle = '#1a3a1a';
    ctx.fillRect(0, H * 0.65, W, H * 0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.02)';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(0, H * 0.65 + i * (H * 0.35 / 4), W, 1);
    }
    // Stage lights from top (reduced count)
    for (let i = 0; i < 3; i++) {
      const lx = W * (0.2 + i * 0.3);
      const lg = ctx.createLinearGradient(lx, 0, lx + Math.sin(t * 0.02 + i) * 60, H * 0.65);
      lg.addColorStop(0, `rgba(255,240,180,${0.06 + Math.sin(t * 0.05 + i) * 0.02})`);
      lg.addColorStop(1, 'transparent');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx + 100, H * 0.65);
      ctx.lineTo(lx - 100, H * 0.65);
      ctx.closePath();
      ctx.fill();
    }
    // Ground pyro (always-on in stadium)
    this._drawFire(W * 0.08, H * 0.66, 0.5, t);
    this._drawFire(W * 0.92, H * 0.66, 0.5, t);
  }

  _drawFlag(code, x, y, w, h, t) {
    const { ctx } = this;
    const wave = (px) => Math.sin(px * 0.04 + t * 0.15) * 8;
    const flags = {
      br: () => {
        // Brazil: green bg
        ctx.fillStyle = '#009C3B'; ctx.fillRect(x, y, w, h);
        // Yellow diamond
        ctx.fillStyle = '#FFDF00';
        ctx.beginPath();
        ctx.moveTo(x + w/2, y + 6);
        ctx.lineTo(x + w - 10, y + h/2);
        ctx.lineTo(x + w/2, y + h - 6);
        ctx.lineTo(x + 10, y + h/2);
        ctx.closePath(); ctx.fill();
        // Blue circle
        ctx.fillStyle = '#002776';
        ctx.beginPath(); ctx.ellipse(x+w/2, y+h/2, w*0.16, h*0.3, 0, 0, Math.PI*2); ctx.fill();
        // White band
        ctx.fillStyle = '#fff'; ctx.fillRect(x+w/2-w*0.16, y+h*0.43, w*0.32, h*0.08);
        ctx.fillStyle = '#009C3B';
        ctx.font = `bold ${h*0.06}px sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText('ORDEM E PROGRESSO', x+w/2, y+h*0.47);
      },
      fr: () => {
        const sw = w/3;
        ctx.fillStyle = '#002395'; ctx.fillRect(x, y, sw, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x+sw, y, sw, h);
        ctx.fillStyle = '#ED2939'; ctx.fillRect(x+sw*2, y, sw, h);
      },
      ar: () => {
        ctx.fillStyle = '#74ACDF'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y+h/3, w, h/3);
        // Sun
        ctx.fillStyle = '#F6B40E';
        ctx.beginPath(); ctx.arc(x+w/2, y+h/2, h*0.14, 0, Math.PI*2); ctx.fill();
        for (let r=0;r<16;r++) {
          const a = (r/16)*Math.PI*2, sr = h*0.17+h*0.04*(r%2?0:1);
          ctx.beginPath(); ctx.moveTo(x+w/2, y+h/2);
          ctx.lineTo(x+w/2+Math.cos(a)*sr, y+h/2+Math.sin(a)*sr);
          ctx.strokeStyle='#F6B40E'; ctx.lineWidth=1.5; ctx.stroke();
        }
      },
      pt: () => {
        ctx.fillStyle = '#006600'; ctx.fillRect(x, y, w*0.4, h);
        ctx.fillStyle = '#FF0000'; ctx.fillRect(x+w*0.4, y, w*0.6, h);
        // Shield placeholder
        ctx.fillStyle = '#FFFF00';
        ctx.beginPath(); ctx.arc(x+w*0.4, y+h/2, h*0.18, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#006600';
        ctx.font = `bold ${h*0.18}px sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText('PT', x+w*0.4, y+h/2);
      },
      no: () => {
        ctx.fillStyle = '#EF2B2D'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x+w*0.3-6, y, 12, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y+h/2-6, w, 12);
        ctx.fillStyle = '#002868'; ctx.fillRect(x+w*0.3-3, y, 6, h);
        ctx.fillStyle = '#002868'; ctx.fillRect(x, y+h/2-3, w, 6);
      },
      dk: () => {
        ctx.fillStyle = '#C60C30'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x+w*0.32-5, y, 10, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y+h/2-5, w, 10);
      },
      ci: () => {
        const sw = w/3;
        ctx.fillStyle = '#F77F00'; ctx.fillRect(x, y, sw, h);
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x+sw, y, sw, h);
        ctx.fillStyle = '#009A44'; ctx.fillRect(x+sw*2, y, sw, h);
      },
    };
    // Save + clip for wave effect
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    (flags[code] || flags.br)();
    ctx.restore();
    // Border
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    // Shadow
    ctx.shadowBlur = 30; ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.strokeRect(x, y, w, h);
    ctx.shadowBlur = 0;
  }

  _getFlag(code) {
    const FLAGS={br:'🇧🇷',fr:'🇫🇷',ar:'🇦🇷',pt:'🇵🇹',no:'🇳🇴',dk:'🇩🇰',ci:'🇨🇮',es:'🇪🇸',de:'🇩🇪'};
    return FLAGS[code]||'🏳️';
  }

  _getFlagColors(code) {
    const C={br:{c1:'#009C3B',c2:'#FFDF00'},fr:{c1:'#002395',c2:'#ED2939'},ar:{c1:'#74ACDF',c2:'#F6B40E'},pt:{c1:'#006600',c2:'#FF0000'},no:{c1:'#EF2B2D',c2:'#002868'},dk:{c1:'#C60C30',c2:'#FFFFFF'},ci:{c1:'#F77F00',c2:'#009A44'}};
    return C[code]||C.br;
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
  }
  _roundRectFill(ctx,x,y,w,h,r){this._roundRect(ctx,x,y,w,h,r);ctx.fill();}
  _roundRectStroke(ctx,x,y,w,h,r){this._roundRect(ctx,x,y,w,h,r);ctx.stroke();}
}
