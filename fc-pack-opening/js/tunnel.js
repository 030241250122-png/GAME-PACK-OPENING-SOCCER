// ===========================
// TUNNEL ANIMATION
// ===========================

class TunnelAnimation {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.animFrame = null;
    this.t = 0;
    this.phase = 'green'; // 'green' | 'flash' | 'gold'
    this.onComplete = null;
    this.resize();
  }

  resize() {
    this.canvas.width = this.canvas.offsetWidth || window.innerWidth;
    this.canvas.height = this.canvas.offsetHeight || window.innerHeight;
    this.cx = this.canvas.width / 2;
    this.cy = this.canvas.height / 2;
  }

  start(onComplete) {
    this.onComplete = onComplete;
    this.t = 0;
    this.phase = 'green';
    this.animate();
  }

  stop() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
  }

  animate() {
    this.t++;
    this.draw();

    // Phase transitions
    if (this.t === 80) {
      this.phase = 'flash';
    } else if (this.t === 100) {
      this.phase = 'gold';
    } else if (this.t === 200) {
      this.stop();
      if (this.onComplete) this.onComplete();
      return;
    }

    this.animFrame = requestAnimationFrame(() => this.animate());
  }

  draw() {
    const { ctx, canvas, cx, cy, t } = this;
    const w = canvas.width, h = canvas.height;

    // Background
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, w, h);

    if (this.phase === 'green') {
      this.drawGreenTunnel(t);
    } else if (this.phase === 'flash') {
      this.drawFlash(t - 80);
    } else if (this.phase === 'gold') {
      this.drawGoldTunnel(t - 100);
    }
  }

  drawGreenTunnel(t) {
    const { ctx, cx, cy, canvas } = this;
    const w = canvas.width, h = canvas.height;
    const speed = t * 15;

    // Dark bg with slight green radial
    const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    bgGrad.addColorStop(0, '#0A1A0A');
    bgGrad.addColorStop(1, '#050810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw FC ONLINE branding on side panels
    this.drawSidePanels(t, '#00FF88', '#00E5FF', '#0A1A0A', '#051005');

    // Tunnel perspective lines - GREEN
    ctx.save();
    const numLines = 12;
    for (let i = 0; i < numLines; i++) {
      const angle = (i / numLines) * Math.PI * 2;
      const spread = 0.8;
      const sx = cx + Math.cos(angle) * w * spread;
      const sy = cy + Math.sin(angle) * h * spread;

      const progress = ((t * 0.04 + i * 0.1) % 1);
      const lx = cx + (sx - cx) * (1 - progress);
      const ly = cy + (sy - cy) * (1 - progress);

      const opacity = progress < 0.5 ? progress * 2 : (1 - progress) * 2;

      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(cx + (sx - cx) * Math.max(0, (1 - progress - 0.2)), cy + (sy - cy) * Math.max(0, (1 - progress - 0.2)));

      const grad = ctx.createLinearGradient(cx, cy, sx, sy);
      grad.addColorStop(0, `rgba(0, 255, 136, ${opacity})`);
      grad.addColorStop(1, `rgba(0, 229, 255, ${opacity * 0.3})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // Floor lines (bottom perspective)
    ctx.save();
    const floorY = cy + h * 0.15;
    const numFloorLines = 5;
    for (let i = 0; i < numFloorLines; i++) {
      const zOffset = ((speed * 0.5 + i * (h / numFloorLines)) % h);
      const yPos = floorY + zOffset * 0.3;
      if (yPos > h) continue;

      const alpha = 0.3 + (zOffset / h) * 0.5;
      ctx.strokeStyle = `rgba(0, 255, 136, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, yPos);
      ctx.lineTo(w, yPos);
      ctx.stroke();

      // side lines converging to center
      const spread = (yPos - floorY) / (h - floorY);
      const leftX = cx - spread * cx;
      const rightX = cx + spread * (w - cx);
      ctx.beginPath();
      ctx.moveTo(leftX, yPos);
      ctx.lineTo(cx, floorY);
      ctx.strokeStyle = `rgba(0, 255, 136, ${alpha * 0.5})`;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rightX, yPos);
      ctx.lineTo(cx, floorY);
      ctx.stroke();
    }
    ctx.restore();

    // Card silhouette approaching
    const cardProgress = Math.min(1, t / 80);
    const cardScale = cardProgress * 0.4 + 0.05;
    const cardW = 90 * cardScale;
    const cardH = 130 * cardScale;

    ctx.save();
    ctx.translate(cx, cy + 20);

    // Glow around card
    const glowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, cardW * 3);
    glowGrad.addColorStop(0, `rgba(0, 229, 255, ${0.4 * cardProgress})`);
    glowGrad.addColorStop(0.5, `rgba(0, 255, 136, ${0.15 * cardProgress})`);
    glowGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowGrad;
    ctx.fillRect(-cardW * 3, -cardH * 3, cardW * 6, cardH * 6);

    // Card body
    ctx.fillStyle = `rgba(0, 200, 255, ${0.8 * cardProgress})`;
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#00E5FF';
    this.roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 6 * cardScale);
    ctx.fill();

    // Card shimmer
    const shimmerGrad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
    shimmerGrad.addColorStop(0, 'rgba(255,255,255,0.4)');
    shimmerGrad.addColorStop(0.5, 'rgba(255,255,255,0.1)');
    shimmerGrad.addColorStop(1, 'rgba(255,255,255,0.3)');
    ctx.fillStyle = shimmerGrad;
    this.roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 6 * cardScale);
    ctx.fill();

    ctx.restore();

    // Center glow
    const centerGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 150);
    centerGlow.addColorStop(0, `rgba(0, 229, 255, ${0.15 + Math.sin(t * 0.1) * 0.05})`);
    centerGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = centerGlow;
    ctx.fillRect(cx - 150, cy - 150, 300, 300);
  }

  drawSidePanels(t, primaryColor, secondaryColor, bgColorDark, bgColorLight) {
    const { ctx, canvas } = this;
    const w = canvas.width, h = canvas.height;

    // Left panel
    ctx.save();
    const panelW = w * 0.22;
    const panelGrad = ctx.createLinearGradient(0, 0, panelW, 0);
    panelGrad.addColorStop(0, bgColorDark);
    panelGrad.addColorStop(1, bgColorLight);
    ctx.fillStyle = panelGrad;
    ctx.fillRect(0, 0, panelW, h);

    // Vertical accent lines
    for (let i = 0; i < 3; i++) {
      const x = panelW * (0.2 + i * 0.3);
      ctx.strokeStyle = `${primaryColor}33`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // FC ONLINE text vertical on left
    ctx.save();
    ctx.translate(panelW * 0.5, h * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = primaryColor;
    ctx.globalAlpha = 0.3;
    ctx.font = 'bold 14px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FC ONLINE', 0, 0);
    ctx.restore();

    // Right border glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = primaryColor;
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(panelW, 0);
    ctx.lineTo(panelW, h);
    ctx.stroke();
    ctx.restore();

    // Right panel (mirrored)
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    const panelGrad2 = ctx.createLinearGradient(0, 0, panelW, 0);
    panelGrad2.addColorStop(0, bgColorDark);
    panelGrad2.addColorStop(1, bgColorLight);
    ctx.fillStyle = panelGrad2;
    ctx.fillRect(0, 0, panelW, h);

    ctx.save();
    ctx.translate(panelW * 0.5, h * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = secondaryColor;
    ctx.globalAlpha = 0.3;
    ctx.font = 'bold 14px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FC ONLINE', 0, 0);
    ctx.restore();

    ctx.shadowBlur = 20;
    ctx.shadowColor = secondaryColor;
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(panelW, 0);
    ctx.lineTo(panelW, h);
    ctx.stroke();
    ctx.restore();
  }

  drawFlash(t) {
    const { ctx, canvas, cx, cy } = this;
    const w = canvas.width, h = canvas.height;
    const progress = t / 20;

    if (progress < 0.5) {
      const alpha = progress * 2;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(0, 0, w, h);
    } else {
      const alpha = 1 - (progress - 0.5) * 2;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  drawGoldTunnel(t) {
    const { ctx, cx, cy, canvas } = this;
    const w = canvas.width, h = canvas.height;
    const speed = t * 20;

    // Golden bg
    const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    bgGrad.addColorStop(0, '#2A1800');
    bgGrad.addColorStop(0.5, '#1A0E00');
    bgGrad.addColorStop(1, '#050810');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Ceiling lights effect
    ctx.save();
    const numCeilingLights = 8;
    for (let i = 0; i < numCeilingLights; i++) {
      const x = (i / (numCeilingLights - 1)) * w;
      const lightGrad = ctx.createRadialGradient(x, 0, 0, x, 0, 80);
      lightGrad.addColorStop(0, 'rgba(255, 220, 100, 0.4)');
      lightGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(x - 80, 0, 160, 160);
    }
    ctx.restore();

    // Gold side panels
    this.drawSidePanels(t, '#FFD700', '#D4A843', '#1A1000', '#0D0800');

    // Gold tunnel lines
    ctx.save();
    const numLines = 16;
    for (let i = 0; i < numLines; i++) {
      const progress = ((t * 0.03 + i * (1 / numLines)) % 1);
      const angle = (i / numLines) * Math.PI * 2;
      const sx = cx + Math.cos(angle) * w;
      const sy = cy + Math.sin(angle) * h;

      const lerpProgress = 1 - progress;
      const lx = cx + (sx - cx) * lerpProgress;
      const ly = cy + (sy - cy) * lerpProgress;
      const lx2 = cx + (sx - cx) * Math.max(0, lerpProgress - 0.15);
      const ly2 = cy + (sy - cy) * Math.max(0, lerpProgress - 0.15);

      const alpha = lerpProgress < 0.5 ? lerpProgress * 2 : (1 - lerpProgress) * 2;

      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx2, ly2);

      const lineGrad = ctx.createLinearGradient(lx2, ly2, lx, ly);
      lineGrad.addColorStop(0, `rgba(255, 215, 0, ${alpha})`);
      lineGrad.addColorStop(1, `rgba(212, 168, 67, ${alpha * 0.3})`);
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();

    // Floor grid (gold)
    ctx.save();
    const floorY = h * 0.55;
    const numFloorLines = 8;
    for (let i = 0; i < numFloorLines; i++) {
      const zOffset = ((speed * 0.4 + i * (h / numFloorLines)) % h) * 0.8;
      const yPos = floorY + zOffset * 0.5;
      if (yPos > h) continue;
      const alpha = 0.2 + (zOffset / h) * 0.5;
      ctx.strokeStyle = `rgba(212, 168, 67, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, yPos);
      ctx.lineTo(w, yPos);
      ctx.stroke();
    }

    // Side rails (gold floor lines going to vanishing point)
    const railAlpha = 0.6 + Math.sin(t * 0.1) * 0.2;
    ctx.strokeStyle = `rgba(255, 215, 0, ${railAlpha})`;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h);
    ctx.lineTo(cx, h * 0.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.85, h);
    ctx.lineTo(cx, h * 0.5);
    ctx.stroke();
    ctx.restore();

    // Position label in center far end
    if (t > 30) {
      const labelAlpha = Math.min(1, (t - 30) / 20);
      ctx.save();
      ctx.globalAlpha = labelAlpha;
      ctx.fillStyle = '#000';
      ctx.font = 'bold 48px Bebas Neue, cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LB', cx, cy);
      ctx.restore();
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

window.TunnelAnimation = TunnelAnimation;
