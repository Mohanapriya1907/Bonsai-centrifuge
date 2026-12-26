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
   * Renders the in-game HUD: Level, Collected/Remaining Ore, Dual Chute Progress, Balance, Timer, and Pause button.
   */
  renderHUD(ctx, width, height, { level, collectedOre, remainingOre, leftChute, rightChute, chuteTarget, timerSeconds, onPause }) {
    this.beginFrame();

    const pad = 16;
    const barH = 62;

    // Top HUD bar background
    ctx.fillStyle = 'rgba(244, 238, 220, 0.92)';
    ctx.strokeStyle = '#6d513b';
    ctx.lineWidth = 2;
    this._roundRect(ctx, pad, pad, width - pad * 2, barH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textBaseline = 'middle';
    const midY = pad + barH / 2;

    // Level & Ore Counts
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Level ${level}`, pad + 16, midY - 11);

    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#3b4f3e';
    ctx.fillText(`Collected: ${collectedOre}  |  Left: ${remainingOre}`, pad + 16, midY + 12);

    // Dual Output Chute Progress Bars + Balance Indicator
    if (width > 680) {
      const dualX = pad + 235;
      const barW = Math.min(130, Math.max(80, (width - 560) / 2));

      // Left Chute (HEAVY)
      const leftDone = leftChute >= chuteTarget;
      ctx.fillStyle = '#6e3410';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`Heavy (L): ${leftChute}/${chuteTarget}${leftDone ? ' ✓' : ''}`, dualX, midY - 13);
      ctx.fillStyle = '#d3cbb5';
      this._roundRect(ctx, dualX, midY + 2, barW, 11, 5);
      ctx.fill();
      const leftRatio = Math.min(1, leftChute / Math.max(1, chuteTarget));
      if (leftRatio > 0) {
        ctx.fillStyle = '#d97736';
        this._roundRect(ctx, dualX, midY + 2, Math.max(10, barW * leftRatio), 11, 5);
        ctx.fill();
      }

      // Right Chute (LIGHT)
      const rightX = dualX + barW + 18;
      const rightDone = rightChute >= chuteTarget;
      ctx.fillStyle = '#1f5e39';
      ctx.fillText(`Light (R): ${rightChute}/${chuteTarget}${rightDone ? ' ✓' : ''}`, rightX, midY - 13);
      ctx.fillStyle = '#d3cbb5';
      this._roundRect(ctx, rightX, midY + 2, barW, 11, 5);
      ctx.fill();
      const rightRatio = Math.min(1, rightChute / Math.max(1, chuteTarget));
      if (rightRatio > 0) {
        ctx.fillStyle = '#4eb87a';
        this._roundRect(ctx, rightX, midY + 2, Math.max(10, barW * rightRatio), 11, 5);
        ctx.fill();
      }

      // Balance Status
      const diff = leftChute - rightChute;
      const balanceLabel =
        Math.abs(diff) <= 1 ? 'BALANCED' : diff > 0 ? 'HEAVY LEADING' : 'LIGHT LEADING';
      const balanceColor =
        Math.abs(diff) <= 1 ? '#3d7a47' : diff > 0 ? '#b85c1e' : '#2a8552';

      ctx.fillStyle = balanceColor;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(balanceLabel, rightX + barW + 16, midY);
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
      pad + 13,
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
   * Renders short, beginner-friendly tutorial hints for Level 1.
   */
  renderTutorialHint(ctx, width, text) {
    if (!text) return;

    ctx.save();
    ctx.font = '14px sans-serif';
    const textW = ctx.measureText(text).width;
    const boxW = Math.min(width - 32, textW + 36);
    const boxH = 34;
    const boxX = (width - boxW) / 2;
    const boxY = 88;

    ctx.fillStyle = 'rgba(45, 68, 49, 0.88)';
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 1.5;
    this._roundRect(ctx, boxX, boxY, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fdfaf2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, boxY + boxH / 2);
    ctx.restore();
  }

  /**
   * Renders the Level Complete summary screen with celebratory sparkles and Continue button.
   */
  renderLevelComplete(ctx, width, height, { level, leftChute, rightChute, chuteTarget, timeRemaining, time, onContinue, onMainMenu }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.55)';
    ctx.fillRect(0, 0, width, height);

    // Celebratory floating sparkles
    for (let i = 0; i < 16; i++) {
      const sx = ((i * 97 + time * 30) % width);
      const sy = ((height - ((time * 55 + i * 67) % height)));
      ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 184, 115, 0.75)' : 'rgba(168, 240, 198, 0.75)';
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    const cardW = Math.min(420, width - 40);
    const cardH = 310;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`LEVEL ${level} COMPLETE!`, width / 2, cardY + 46);

    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#3b4f3e';
    ctx.fillText(`Heavy Chute (L): ${leftChute} / ${chuteTarget}`, width / 2, cardY + 96);
    ctx.fillText(`Light Chute (R): ${rightChute} / ${chuteTarget}`, width / 2, cardY + 124);
    ctx.fillText(`Time Remaining: ${Math.ceil(timeRemaining)}s`, width / 2, cardY + 152);

    const btnW = cardW - 72;
    this._drawButton(
      ctx,
      'continue_next',
      cardX + 36,
      cardY + 186,
      btnW,
      44,
      `Continue to Level ${level + 1}`,
      '#5c914d',
      '#6fa85e',
      onContinue
    );
    this._drawButton(
      ctx,
      'complete_menu',
      cardX + 36,
      cardY + 242,
      btnW,
      42,
      'Main Menu',
      '#755941',
      '#8c6b4f',
      onMainMenu
    );
  }

  /**
   * Renders the Game Over summary screen with failure reason, Retry, and Main Menu buttons.
   */
  renderGameOver(ctx, width, height, { level, leftChute, rightChute, chuteTarget, failReason, onRetry, onMainMenu }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.6)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(420, width - 40);
    const cardH = 310;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a2e2e';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('LEVEL INCOMPLETE', width / 2, cardY + 44);

    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = '#9c3d3d';
    ctx.fillText(failReason || 'Targets not met', width / 2, cardY + 78);

    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#3b4f3e';
    ctx.fillText(`Target: ${chuteTarget} per chute`, width / 2, cardY + 114);
    ctx.fillText(`Heavy (L): ${leftChute}  |  Light (R): ${rightChute}`, width / 2, cardY + 142);

    const btnW = cardW - 72;
    this._drawButton(ctx, 'retry_level', cardX + 36, cardY + 184, btnW, 44, `Retry Level ${level}`, '#5c914d', '#6fa85e', onRetry);
    this._drawButton(ctx, 'gameover_menu', cardX + 36, cardY + 240, btnW, 42, 'Main Menu', '#755941', '#8c6b4f', onMainMenu);
  }

  /**
   * Renders the Pause overlay with Resume, Restart, and Main Menu buttons.
   */
  renderPauseOverlay(ctx, width, height, { onResume, onRestart, onMainMenu }) {
    this.beginFrame();

    ctx.fillStyle = 'rgba(20, 30, 22, 0.55)';
    ctx.fillRect(0, 0, width, height);

    const cardW = Math.min(340, width - 40);
    const cardH = 276;
    const cardX = (width - cardW) / 2;
    const cardY = (height - cardH) / 2;

    this._drawPanel(ctx, cardX, cardY, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2d4431';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PAUSED', width / 2, cardY + 48);

    const btnW = cardW - 72;
    this._drawButton(ctx, 'resume', cardX + 36, cardY + 88, btnW, 44, 'Resume', '#5c914d', '#6fa85e', onResume);
    this._drawButton(ctx, 'pause_restart', cardX + 36, cardY + 144, btnW, 44, 'Restart Level', '#4e6f7d', '#5f8494', onRestart);
    this._drawButton(ctx, 'main_menu', cardX + 36, cardY + 200, btnW, 44, 'Main Menu', '#755941', '#8c6b4f', onMainMenu);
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
