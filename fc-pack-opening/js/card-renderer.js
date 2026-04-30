// ===========================
// CARD RENDERER
// ===========================

class CardRenderer {
  static getRarityGradient(rarity, color, accentColor) {
    const gradients = {
      legendary: `linear-gradient(145deg, ${color} 0%, #1A0A3A 30%, ${color}AA 60%, #2A0050 100%)`,
      epic: `linear-gradient(145deg, ${color} 0%, #2A1500 30%, ${color}AA 60%, #3A2000 100%)`,
      rare: `linear-gradient(145deg, ${color} 0%, #001530 30%, ${color}AA 60%, #002550 100%)`,
      uncommon: `linear-gradient(145deg, ${color} 0%, #001A10 30%, ${color}AA 60%, #003020 100%)`
    };
    return gradients[rarity] || gradients.uncommon;
  }

  static getRarityBorderColor(rarity) {
    const colors = {
      legendary: '#8B5CF6',
      epic: '#F59E0B',
      rare: '#3B82F6',
      uncommon: '#10B981'
    };
    return colors[rarity] || colors.uncommon;
  }

  static getTypeColor(type) {
    const colors = {
      'CC': '#9B59B6',
      'TOTY': '#E74C3C',
      'MDL': '#3498DB',
      'UT': '#2ECC71',
      'JNM': '#F39C12',
      'DC': '#1ABC9C'
    };
    return colors[type] || '#888';
  }

  // Draw the player silhouette using canvas (since we have no real images)
  static drawPlayerSilhouette(canvas, color = '#333') {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Simple stylized player silhouette
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;

    // Head
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.18, w * 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.3);
    ctx.lineTo(w * 0.62, h * 0.3);
    ctx.lineTo(w * 0.68, h * 0.62);
    ctx.lineTo(w * 0.32, h * 0.62);
    ctx.closePath();
    ctx.fill();

    // Left arm
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.32);
    ctx.lineTo(w * 0.2, h * 0.55);
    ctx.lineTo(w * 0.26, h * 0.57);
    ctx.lineTo(w * 0.44, h * 0.36);
    ctx.closePath();
    ctx.fill();

    // Right arm
    ctx.beginPath();
    ctx.moveTo(w * 0.62, h * 0.32);
    ctx.lineTo(w * 0.8, h * 0.48);
    ctx.lineTo(w * 0.74, h * 0.52);
    ctx.lineTo(w * 0.56, h * 0.37);
    ctx.closePath();
    ctx.fill();

    // Left leg
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.62);
    ctx.lineTo(w * 0.3, h * 1.0);
    ctx.lineTo(w * 0.42, h * 1.0);
    ctx.lineTo(w * 0.48, h * 0.62);
    ctx.closePath();
    ctx.fill();

    // Right leg
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.62);
    ctx.lineTo(w * 0.58, h * 1.0);
    ctx.lineTo(w * 0.7, h * 1.0);
    ctx.lineTo(w * 0.62, h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 1;
  }

  static createCardHTML(player) {
    const borderColor = this.getRarityBorderColor(player.rarity);
    const bgGradient = this.getRarityGradient(player.rarity, player.color, player.accentColor);
    const typeColor = this.getTypeColor(player.type);

    const cardId = `card-${player.id}-${Date.now()}`;
    const canvasId = `player-canvas-${player.id}-${Date.now()}`;

    const html = `
      <div class="player-card" id="${cardId}" data-rarity="${player.rarity}">
        <div class="card-border-glow" style="background: ${borderColor}; box-shadow: 0 0 20px ${borderColor};"></div>
        <div class="card-face">
          <div class="card-bg" style="background: ${bgGradient};"></div>
          
          <!-- Decorative pattern -->
          <div style="position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent,transparent 15px,rgba(255,255,255,0.02) 15px,rgba(255,255,255,0.02) 16px);border-radius:12px;"></div>
          
          <!-- Golden accent lines -->
          <div style="position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,${player.accentColor},transparent);border-radius:12px 12px 0 0;opacity:0.8;"></div>
          <div style="position:absolute;bottom:60px;left:0;right:0;height:1px;background:${player.accentColor};opacity:0.3;"></div>
          
          <div class="card-top">
            <div class="card-rating" style="color:white;text-shadow:0 0 15px ${player.accentColor};">${player.rating}</div>
            <div class="card-position" style="color:${player.accentColor};">${player.position}</div>
            <div class="card-season" style="border-color:${player.accentColor}66;">${player.season}</div>
          </div>
          
          <div class="card-player-image">
            <div class="card-player-silhouette">
              <canvas id="${canvasId}" width="160" height="120" style="width:100%;height:100%;"></canvas>
            </div>
          </div>
          
          <div class="card-bottom" style="background:rgba(0,0,0,0.5);border-top:1px solid ${player.accentColor}44;">
            <div class="card-name">${player.name}</div>
            <div class="card-type-row">
              <span class="card-type-badge" style="background:${typeColor}33;border-color:${typeColor};color:${typeColor};">${player.type}</span>
              <span class="card-nationality">${player.nationality}</span>
            </div>
          </div>
        </div>
        <div class="card-shine"></div>
      </div>
    `;

    return { html, canvasId, cardId };
  }

  static initCardCanvas(canvasId, player) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    canvas.width = 160;
    canvas.height = 120;

    // Draw player silhouette with slight color variation
    const silhouetteColor = player.accentColor + '99';
    this.drawPlayerSilhouette(canvas, player.accentColor);

    // Add glow overlay
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(80, 60, 0, 80, 60, 80);
    grad.addColorStop(0, player.accentColor + '22');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 160, 120);
  }

  // Big player figure for stage (SVG-based)
  static createStageFigureHTML(player) {
    const color = player.accentColor;
    return `
      <svg width="100" height="180" viewBox="0 0 100 180" xmlns="http://www.w3.org/2000/svg">
        <!-- Jersey -->
        <ellipse cx="50" cy="34" rx="13" ry="13" fill="${color}" opacity="0.9"/>
        <!-- Body -->
        <path d="M28 62 L72 62 L78 110 L22 110 Z" fill="${color}" opacity="0.85"/>
        <!-- Shorts -->
        <path d="M28 110 L50 130 L72 110 Z" fill="${player.color}" opacity="0.9"/>
        <!-- Left leg -->
        <path d="M30 128 L24 175 L38 175 L42 128 Z" fill="${color}" opacity="0.8"/>
        <!-- Right leg -->
        <path d="M58 128 L62 175 L76 175 L70 128 Z" fill="${color}" opacity="0.8"/>
        <!-- Left arm -->
        <path d="M28 65 L14 100 L22 103 L36 70 Z" fill="${color}" opacity="0.8"/>
        <!-- Right arm -->
        <path d="M72 65 L88 92 L80 97 L64 70 Z" fill="${color}" opacity="0.8"/>
        <!-- Head -->
        <circle cx="50" cy="34" r="14" fill="#F4C28D"/>
        <!-- Jersey number -->
        <text x="50" y="90" text-anchor="middle" fill="white" font-size="14" font-weight="bold" font-family="Bebas Neue, cursive">${player.id * 7 % 30 + 1}</text>
        <!-- Shadow -->
        <ellipse cx="50" cy="176" rx="28" ry="4" fill="rgba(0,0,0,0.3)"/>
      </svg>
    `;
  }
}

window.CardRenderer = CardRenderer;
