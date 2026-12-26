/**
 * Bonsai Centrifuge — Menu & In-Game HUD
 * Handles interactive mouse buttons, main menu, sub-menus, and HUD rendering.
 */

class GameUI {
  constructor() {
    this.buttons = [];
    this.hoveredButtonId = null;
  }

  /**
   * Clears registered interactive buttons for the current frame.
   */
  beginFrame() {
    this.buttons = [];
  }

  /**
   * Registers a clickable button hitbox.
   */
  _registerButton(id, x, y, w, h, onClick) {
    this.buttons.push({ id, x, y, w, h, onClick });
  }

  /**
   * Updates hover state and cursor style based on mouse position.
   */
  handleMouseMove(x, y, canvas) {
    let hovered = null;
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        hovered = b.id;
        break;
      }
    }
    this.hoveredButtonId = hovered;
    if (canvas) {
      canvas.style.cursor = hovered ? 'pointer' : 'default';
    }
  }

  /**
   * Triggers the clicked button's callback if hit.
   */
  handleMouseDown(x, y) {
    for (let i = this.buttons.length - 1; i >= 0; i--) {
      const b = this.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.onClick();
        return true;
      }
    }
    return false;
  }

  /**
   * Renders the Main Menu with Play, Level Selection, Instructions, and Sound Toggle.
   */
  renderMainMenu(ctx, width, height, { soundEnabled, currentLevel, onPlay, onLevelSelect, onInstructions, onToggleSound }) {
    this.beginFrame();

    // Soft translucent backdrop so the garden remains visible
    ctx.fillStyle = 'rgba(20, 30, 22, 0.45)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(420, width - 40);
    const cardH = 380;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    // Title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('BONSAI CENTRIFUGE', width / 2, cardY + 52);

    ctx.fillStyle = '#5c755e';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Selected: Level ${currentLevel}`, width / 2, cardY + 84);

    // Menu Buttons
    const btnW = cardW - 72;
    const btnH = 46;
    const btnX = cardX + 36;
    const startY = cardY + 114;
    const gap = 14;

    this._drawButton(ctx, 'play', btnX, startY, btnW, btnH, 'Play', '#5c914d', '#6fa85e', onPlay);
    this._drawButton(ctx, 'levels', btnX, startY + (btnH + gap), btnW, btnH, 'Level Selection', '#4e6f7d', '#5f8494', onLevelSelect);
    this._drawButton(ctx, 'instructions', btnX, startY + (btnH + gap) * 2, btnW, btnH, 'Instructions', '#4e6f7d', '#5f8494', onInstructions);
    this._drawButton(
      ctx,
      'sound',
      btnX,
      startY + (btnH + gap) * 3,
      btnW,
      btnH,
      `Sound: ${soundEnabled ? 'ON' : 'OFF'}`,
      soundEnabled ? '#755941' : '#6c6f6d',
      soundEnabled ? '#8c6b4f' : '#808481',
      onToggleSound
    );
  }

  /**
   * Renders the Level Selection overlay.
   */
  renderLevelSelect(ctx, width, height, { currentLevel, maxLevels, onSelectLevel, onBack }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.52)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(440, width - 40);
    const cardH = 320;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('LEVEL SELECTION', width / 2, cardY + 46);

    const cols = 3;
    const btnW = 96;
    const btnH = 48;
    const gap = 16;
    const gridW = cols * btnW + (cols - 1) * gap;
    const startX = (width - gridW) / 2;
    const startY = cardY + 90;

    for (let i = 1; i <= maxLevels; i++) {
      const idx = i - 1;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = startX + col * (btnW + gap);
      const by = startY + row * (btnH + gap);
      const isSelected = i === currentLevel;

      this._drawButton(
        ctx,
        `level_${i}`,
        bx,
        by,
        btnW,
        btnH,
        `Level ${i}`,
        isSelected ? '#5c914d' : '#4e6f7d',
        isSelected ? '#6fa85e' : '#5f8494',
        () => onSelectLevel(i)
      );
    }

    this._drawButton(
      ctx,
      'back_levels',
      (width - 160) / 2,
      cardY + cardH - 64,
      160,
      42,
      'Back',
      '#755941',
      '#8c6b4f',
      onBack
    );
  }

  /**
   * Renders the Instructions overlay.
   */
  renderInstructions(ctx, width, height, { onBack }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.52)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(480, width - 40);
    const cardH = 340;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('INSTRUCTIONS', width / 2, cardY + 44);

    const lines = [
      '• Guide ore through the wooden centrifuge',
      '  in the miniature bonsai garden.',
      '• Collect all remaining ore to fill the',
      '  output chute before time runs out.',
      '• Press P or ESC (or click Pause) anytime',
      '  to pause the game.',
    ];

    ctx.textAlign = 'left';
    ctx.fillStyle = '#3b4f3e';
    ctx.font = '15px sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, cardX + 36, cardY + 100 + idx * 28);
    });

    this._drawButton(
      ctx,
      'back_instructions',
      (width - 160) / 2,
      cardY + cardH - 64,
      160,
      42,
      'Back',
      '#755941',
      '#8c6b4f',
      onBack
    );
  }

  /**
   * Renders the in-game HUD: Level, Collected Ore, Remaining Ore, Chute Progress, Timer, and Pause button.
   */
  renderHUD(ctx, width, height, { level, collectedOre, remainingOre, chuteProgress, timerSeconds, onPause }) {
    this.beginFrame();

    const pad = 16;
    const barH = 54;

    // Top HUD bar background
    ctx.fillStyle = 'rgba(244, 238, 220, 0.9)';
    ctx.strokeStyle = '#6d513b';
    ctx.lineWidth = 2;
    this._roundRect(ctx, pad, pad, width - pad * 2, barH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textBaseline = 'middle';
    const midY = pad + barH / 2;

    // Level
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Level ${level}`, pad + 18, midY);

    // Collected & Remaining Ore
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#3b4f3e';
    ctx.fillText(`Collected: ${collectedOre}`, pad + 110, midY);
    ctx.fillText(`Remaining: ${remainingOre}`, pad + 230, midY);

    // Output Chute Progress Bar
    const chuteX = pad + 360;
    const chuteW = Math.min(180, Math.max(90, width - 680));
    if (width > 640) {
      ctx.fillStyle = '#3b4f3e';
      ctx.font = '13px sans-serif';
      ctx.fillText('Chute', chuteX, midY - 12);

      // Track
      ctx.fillStyle = '#d3cbb5';
      this._roundRect(ctx, chuteX, midY + 2, chuteW, 12, 6);
      ctx.fill();

      // Fill
      const clamped = Math.max(0, Math.min(1, chuteProgress));
      if (clamped > 0) {
        ctx.fillStyle = '#5c914d';
        this._roundRect(ctx, chuteX, midY + 2, Math.max(12, chuteW * clamped), 12, 6);
        ctx.fill();
      }
    }

    // Timer
    const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const secs = String(Math.floor(timerSeconds % 60)).padStart(2, '0');
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`${mins}:${secs}`, width - pad - 110, midY);

    // Pause Button
    this._drawButton(
      ctx,
      'pause',
      width - pad - 92,
      pad + 9,
      80,
      36,
      'Pause',
      '#755941',
      '#8c6b4f',
      onPause
    );
  }

  /**
   * Renders bottom-center mouse controls for centrifuge direction and rotation strength.
   */
  renderCentrifugeControls(ctx, width, height, { direction, speed, minSpeed, maxSpeed, onCCW, onCW, onSlower, onFaster }) {
    const barW = Math.min(400, width - 32);
    const barH = 48;
    const barX = (width - barW) / 2;
    const barY = height - barH - 16;

    ctx.fillStyle = 'rgba(244, 238, 220, 0.9)';
    ctx.strokeStyle = '#6d513b';
    ctx.lineWidth = 2;
    this._roundRect(ctx, barX, barY, barW, barH, 12);
    ctx.fill();
    ctx.stroke();

    const btnY = barY + 6;
    const btnH = 36;

    // CCW Button
    this._drawButton(
      ctx,
      'ctrl_ccw',
      barX + 8,
      btnY,
      64,
      btnH,
      '◄ CCW',
      direction < 0 ? '#5c914d' : '#4e6f7d',
      direction < 0 ? '#6fa85e' : '#5f8494',
      onCCW
    );

    // Slower Button
    this._drawButton(ctx, 'ctrl_slower', barX + 80, btnY, 38, btnH, '-', '#755941', '#8c6b4f', onSlower);

    // Speed bar & label
    const trackX = barX + 126;
    const trackW = barW - 252;
    const ratio = (speed - minSpeed) / (maxSpeed - minSpeed);

    ctx.fillStyle = '#d3cbb5';
    this._roundRect(ctx, trackX, barY + 26, trackW, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#c9973e';
    this._roundRect(ctx, trackX, barY + 26, Math.max(10, trackW * ratio), 10, 5);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`Speed: ${speed.toFixed(1)}`, trackX + trackW / 2, barY + 15);

    // Faster Button
    this._drawButton(ctx, 'ctrl_faster', barX + barW - 118, btnY, 38, btnH, '+', '#755941', '#8c6b4f', onFaster);

    // CW Button
    this._drawButton(
      ctx,
      'ctrl_cw',
      barX + barW - 72,
      btnY,
      64,
      btnH,
      'CW ►',
      direction > 0 ? '#5c914d' : '#4e6f7d',
      direction > 0 ? '#6fa85e' : '#5f8494',
      onCW
    );
  }

  /**
   * Renders the Pause overlay with Resume and Main Menu buttons.
   */
  renderPauseOverlay(ctx, width, height, { onResume, onMainMenu }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.55)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(340, width - 40);
    const cardH = 220;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PAUSED', width / 2, cardY + 48);

    const btnW = cardW - 72;
    this._drawButton(ctx, 'resume', cardX + 36, cardY + 90, btnW, 44, 'Resume', '#5c914d', '#6fa85e', onResume);
    this._drawButton(ctx, 'main_menu', cardX + 36, cardY + 148, btnW, 44, 'Main Menu', '#755941', '#8c6b4f', onMainMenu);
  }

  _drawPanel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(247, 242, 226, 0.95)';
    ctx.strokeStyle = '#6d513b';
    ctx.lineWidth = 3;
    this._roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.stroke();
  }

  _drawButton(ctx, id, x, y, w, h, label, baseColor, hoverColor, onClick) {
    this._registerButton(id, x, y, w, h, onClick);
    const isHovered = this.hoveredButtonId === id;

    ctx.fillStyle = isHovered ? hoverColor : baseColor;
    ctx.strokeStyle = '#3b2b1d';
    ctx.lineWidth = 2;
    this._roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fdfaf2';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(label, x + w / 2, y + h / 2);
  }

  _roundRect(ctx, x, y, w, h, r) {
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
