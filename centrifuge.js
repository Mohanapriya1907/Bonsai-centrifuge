/**
 * Bonsai Centrifuge — Central Canopy-Pruning Centrifuge Machinery
 * Renders the rotating density drum, internal compartments, outer collector ring,
 * two output chutes, and rotation direction indicators.
 */

class CentrifugeMachinery {
  constructor() {
    this.angle = 0;
    this.speed = 1.1; // magnitude in rad/s
    this.direction = 1; // 1 = clockwise, -1 = counter-clockwise
    this.minSpeed = 0.3;
    this.maxSpeed = 3.2;
    this.compartments = 6;
    this.level = 1;

    // Visual feedback state
    this.feedbackText = '';
    this.feedbackTimer = 0;
  }

  get angularVelocity() {
    return this.speed * this.direction;
  }

  /**
   * Updates the centrifuge drum rotation and feedback timer.
   */
  update(dt) {
    this.angle = (this.angle + this.angularVelocity * dt) % (Math.PI * 2);
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }
  }

  /**
   * Configures centrifuge appearance/compartments for the given level.
   */
  setLevel(level) {
    this.level = level;
    this.compartments = level >= 2 ? 8 : 6;
  }

  /**
   * Resets machinery rotation, speed, and feedback state.
   */
  reset() {
    this.angle = 0;
    this.speed = 1.1;
    this.direction = 1;
    this.feedbackText = '';
    this.feedbackTimer = 0;
  }
  setDirection(dir) {
    const nextDir = dir >= 0 ? 1 : -1;
    if (this.direction !== nextDir) {
      this.direction = nextDir;
      this._triggerFeedback(nextDir > 0 ? 'CLOCKWISE ►' : '◄ COUNTER-CLOCKWISE');
    }
  }

  /**
   * Adjusts rotation strength by delta rad/s, clamped to [minSpeed, maxSpeed].
   */
  adjustSpeed(delta) {
    const prev = this.speed;
    this.speed = Math.max(this.minSpeed, Math.min(this.maxSpeed, +(this.speed + delta).toFixed(2)));
    if (this.speed !== prev) {
      this._triggerFeedback(`SPEED: ${this.speed.toFixed(1)} rad/s`);
    }
  }

  _triggerFeedback(text) {
    this.feedbackText = text;
    this.feedbackTimer = 1.1;
  }

  /**
   * Renders the complete centrifuge machinery centered at (cx, cy).
   */
  render(ctx, width, height, time) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const scale = Math.min(width, height) / 720;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    this._drawOutputChutes(ctx);
    this._drawOuterCollectorRing(ctx);
    this._drawRotatingDrum(ctx);
    this._drawDirectionIndicators(ctx, time);
    this._drawCenterHub(ctx);
    this._drawFeedbackBadge(ctx);

    ctx.restore();
  }

  /**
   * Draws two angled output chutes extending from the outer collector ring.
   */
  _drawOutputChutes(ctx) {
    const chuteConfigs = [
      { dir: -1, angle: Math.PI * 0.78, accent: '#d97736' }, // Left-bottom chute: HEAVY
      { dir: 1, angle: Math.PI * 0.22, accent: '#4eb87a' },  // Right-bottom chute: LIGHT
    ];

    for (const cfg of chuteConfigs) {
      ctx.save();
      ctx.rotate(cfg.angle);

      // Chute body gradient
      const grad = ctx.createLinearGradient(115, -20, 195, 20);
      grad.addColorStop(0, '#7a5233');
      grad.addColorStop(0.5, '#9e6d47');
      grad.addColorStop(1, '#5e3d24');

      ctx.fillStyle = grad;
      ctx.strokeStyle = '#3d2716';
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(118, -22);
      ctx.lineTo(192, -16);
      ctx.lineTo(192, 16);
      ctx.lineTo(118, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner chute channel
      ctx.fillStyle = 'rgba(35, 24, 15, 0.45)';
      ctx.beginPath();
      ctx.moveTo(124, -12);
      ctx.lineTo(188, -9);
      ctx.lineTo(188, 9);
      ctx.lineTo(124, 12);
      ctx.closePath();
      ctx.fill();

      // Color-coded rim at chute mouth
      ctx.fillStyle = cfg.accent;
      ctx.strokeStyle = '#3d2716';
      ctx.lineWidth = 2;
      ctx.fillRect(186, -18, 8, 36);
      ctx.strokeRect(186, -18, 8, 36);

      ctx.restore();
    }
  }

  /**
   * Draws the stationary outer collector ring.
   */
  _drawOuterCollectorRing(ctx) {
    const outerR = 132;
    const innerR = 108;

    // Drop shadow
    ctx.fillStyle = 'rgba(25, 32, 24, 0.25)';
    ctx.beginPath();
    ctx.arc(4, 6, outerR, 0, Math.PI * 2);
    ctx.fill();

    // Ring gradient
    const ringGrad = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
    ringGrad.addColorStop(0, '#5e3f27');
    ringGrad.addColorStop(0.5, '#8f623e');
    ringGrad.addColorStop(1, '#4f3420');

    ctx.fillStyle = ringGrad;
    ctx.strokeStyle = '#362213';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.stroke();

    // Clearly marked collector sections: Left = HEAVY (amber), Right = LIGHT (jade)
    const midR = (outerR + innerR) / 2;
    ctx.lineWidth = 8;
    ctx.lineCap = 'butt';

    // Left section (HEAVY)
    ctx.strokeStyle = 'rgba(217, 119, 54, 0.55)';
    ctx.beginPath();
    ctx.arc(0, 0, midR, Math.PI * 0.54, Math.PI * 1.46);
    ctx.stroke();

    // Right section (LIGHT)
    ctx.strokeStyle = 'rgba(78, 184, 122, 0.55)';
    ctx.beginPath();
    ctx.arc(0, 0, midR, -Math.PI * 0.46, Math.PI * 0.46);
    ctx.stroke();

    // Section dividers at top and bottom
    ctx.strokeStyle = '#362213';
    ctx.lineWidth = 4;
    for (const divAngle of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(divAngle) * innerR, Math.sin(divAngle) * innerR);
      ctx.lineTo(Math.cos(divAngle) * outerR, Math.sin(divAngle) * outerR);
      ctx.stroke();
    }

    // Brass rivets around the collector ring
    ctx.fillStyle = '#d4a64a';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const rx = Math.cos(a) * ((outerR + innerR) / 2);
      const ry = Math.sin(a) * ((outerR + innerR) / 2);
      ctx.beginPath();
      ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /**
   * Draws the circular rotating density drum with internal compartments.
   */
  _drawRotatingDrum(ctx) {
    const drumR = 104;
    const step = (Math.PI * 2) / this.compartments;

    ctx.save();
    ctx.rotate(this.angle);

    // Drum base gradient
    const drumGrad = ctx.createRadialGradient(-18, -18, 12, 0, 0, drumR);
    drumGrad.addColorStop(0, '#d8cfb8');
    drumGrad.addColorStop(0.65, '#b5a88b');
    drumGrad.addColorStop(1, '#85775c');

    ctx.fillStyle = drumGrad;
    ctx.strokeStyle = '#4a3d2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, drumR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Internal compartments (alternating subtle tint + radial dividers)
    for (let i = 0; i < this.compartments; i++) {
      const a0 = i * step;
      const a1 = a0 + step;

      if (i % 2 === 0) {
        ctx.fillStyle = this.level >= 2 ? 'rgba(78, 130, 145, 0.16)' : 'rgba(92, 145, 77, 0.14)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, drumR - 4, a0, a1);
        ctx.closePath();
        ctx.fill();
      }

      // Wooden/brass divider wall
      ctx.strokeStyle = '#5c4228';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a0) * (drumR - 2), Math.sin(a0) * (drumR - 2));
      ctx.stroke();
    }

    // Inner drum rim
    ctx.strokeStyle = '#6e5236';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, drumR - 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws curved directional arrows around the collector ring to show rotation direction.
   */
  _drawDirectionIndicators(ctx, time) {
    const dir = this.angularVelocity >= 0 ? 1 : -1;
    const indicatorR = 148;
    const pulse = 0.75 + Math.sin(time * 4) * 0.25;

    ctx.save();
    ctx.strokeStyle = `rgba(212, 166, 74, ${pulse})`;
    ctx.fillStyle = `rgba(212, 166, 74, ${pulse})`;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    const arcOffsets = [-Math.PI * 0.5, Math.PI * 0.5];
    for (const baseAngle of arcOffsets) {
      const startA = baseAngle - 0.35 * dir;
      const endA = baseAngle + 0.35 * dir;

      ctx.beginPath();
      ctx.arc(0, 0, indicatorR, startA, endA, dir < 0);
      ctx.stroke();

      // Arrowhead at endA
      const tipX = Math.cos(endA) * indicatorR;
      const tipY = Math.sin(endA) * indicatorR;
      const tangent = endA + (Math.PI / 2) * dir;

      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(tangent);
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-5, -5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Draws the central brass hub.
   */
  _drawCenterHub(ctx) {
    const hubGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 20);
    hubGrad.addColorStop(0, '#f0cc75');
    hubGrad.addColorStop(0.7, '#c9973e');
    hubGrad.addColorStop(1, '#7d5a1c');

    ctx.fillStyle = hubGrad;
    ctx.strokeStyle = '#4a3510';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  /**
   * Draws a fading visual feedback badge above the centrifuge when direction or speed changes.
   */
  _drawFeedbackBadge(ctx) {
    if (this.feedbackTimer <= 0 || !this.feedbackText) return;

    const alpha = Math.min(1, this.feedbackTimer / 0.4);
    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.font = 'bold 14px sans-serif';
    const textW = ctx.measureText(this.feedbackText).width;
    const boxW = textW + 28;
    const boxH = 30;
    const bx = -boxW / 2;
    const by = -218;

    ctx.fillStyle = 'rgba(45, 68, 49, 0.9)';
    ctx.strokeStyle = '#d4a64a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fdfaf2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.feedbackText, 0, by + boxH / 2);

    ctx.restore();
  }
}
