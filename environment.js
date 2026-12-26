/**
 * Bonsai Centrifuge — Visual Theme & Garden Environment
 * Renders a colorful 2D illustrated miniature bonsai garden.
 */

class GardenEnvironment {
  constructor() {
    // Floating blossom/pollen motes for relaxing atmosphere
    this.motes = Array.from({ length: 24 }, (_, i) => ({
      xRatio: (i * 0.137) % 1,
      yRatio: (i * 0.293) % 1,
      radius: 1.5 + (i % 3) * 1.1,
      speedY: 8 + (i % 5) * 3,
      swayAmp: 12 + (i % 4) * 6,
      swayFreq: 0.6 + (i % 3) * 0.35,
      phase: i * 1.3,
      isBlossom: i % 3 === 0,
    }));
  }

  /**
   * Main entry point to render the entire garden scene.
   */
  render(ctx, width, height, time) {
    this.drawBackground(ctx, width, height, time);
    this.drawTerraces(ctx, width, height);
    this.drawDecorativeElements(ctx, width, height, time);
    this.drawMachinery(ctx, width, height, time);
    this._drawFloatingMotes(ctx, width, height, time);
  }

  /**
   * Draws the warm sunlit sky gradient, distant misty hills, and soft sun glow.
   */
  drawBackground(ctx, width, height, time) {
    // Warm morning-garden sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#c8e4d4');
    skyGrad.addColorStop(0.45, '#e6f0d8');
    skyGrad.addColorStop(1, '#f4ebd0');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Soft sun glow in upper right
    const sunX = width * 0.82;
    const sunY = height * 0.18;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, Math.min(width, height) * 0.35);
    sunGrad.addColorStop(0, 'rgba(255, 248, 214, 0.9)');
    sunGrad.addColorStop(0.4, 'rgba(255, 238, 185, 0.35)');
    sunGrad.addColorStop(1, 'rgba(255, 238, 185, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, width, height);

    // Distant misty hills
    this._drawHillLayer(ctx, width, height, height * 0.56, '#a9c7b2', 0.0022, 38, 0.4);
    this._drawHillLayer(ctx, width, height, height * 0.65, '#8fb39b', 0.0031, 28, 1.7);
  }

  _drawHillLayer(ctx, width, height, baseY, color, freq, amp, offset) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 24) {
      const y = baseY + Math.sin(x * freq + offset) * amp + Math.cos(x * freq * 0.5) * (amp * 0.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * Draws layered garden terrace platforms with earth/stone bases and mossy tops.
   */
  drawTerraces(ctx, width, height) {
    const terraces = [
      // Back-left upper terrace
      {
        x: width * 0.06,
        y: height * 0.58,
        w: width * 0.32,
        h: height * 0.44,
        earthColor: '#8d6e53',
        rimColor: '#6d513b',
        mossColor: '#6da35b',
        mossHighlight: '#8bc372',
      },
      // Back-right mid terrace
      {
        x: width * 0.62,
        y: height * 0.54,
        w: width * 0.33,
        h: height * 0.48,
        earthColor: '#7f6249',
        rimColor: '#5e4632',
        mossColor: '#5c914d',
        mossHighlight: '#7ab566',
      },
      // Center-foreground main garden terrace
      {
        x: width * 0.14,
        y: height * 0.72,
        w: width * 0.72,
        h: height * 0.32,
        earthColor: '#9c7a5b',
        rimColor: '#70543c',
        mossColor: '#74ab5e',
        mossHighlight: '#96cc7a',
      },
      // Bottom foreground soil/stone border
      {
        x: -20,
        y: height * 0.88,
        w: width + 40,
        h: height * 0.16,
        earthColor: '#6c5440',
        rimColor: '#4c3929',
        mossColor: '#558747',
        mossHighlight: '#72a85f',
      },
    ];

    for (const t of terraces) {
      this._drawSingleTerrace(ctx, t);
    }
  }

  _drawSingleTerrace(ctx, t) {
    const radius = 16;

    // Drop shadow
    ctx.fillStyle = 'rgba(36, 46, 34, 0.18)';
    this._roundRect(ctx, t.x + 6, t.y + 8, t.w, t.h, radius);
    ctx.fill();

    // Earth/stone body
    ctx.fillStyle = t.earthColor;
    ctx.strokeStyle = t.rimColor;
    ctx.lineWidth = 3;
    this._roundRect(ctx, t.x, t.y, t.w, t.h, radius);
    ctx.fill();
    ctx.stroke();

    // Subtle horizontal stone/earth strata lines
    ctx.strokeStyle = 'rgba(60, 42, 28, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x + 18, t.y + 38);
    ctx.lineTo(t.x + t.w - 18, t.y + 38);
    ctx.moveTo(t.x + 32, t.y + 62);
    ctx.lineTo(t.x + t.w - 32, t.y + 62);
    ctx.stroke();

    // Lush moss/grass cap
    ctx.fillStyle = t.mossColor;
    this._roundRect(ctx, t.x - 4, t.y - 6, t.w + 8, 22, 11);
    ctx.fill();

    // Top highlight strip on moss
    ctx.fillStyle = t.mossHighlight;
    this._roundRect(ctx, t.x + 6, t.y - 4, t.w - 12, 8, 4);
    ctx.fill();
  }

  /**
   * Draws tiny bonsai trees with curved branches, decorative zen stones, and moss patches.
   */
  drawDecorativeElements(ctx, width, height, time) {
    const sway = Math.sin(time * 1.1) * 2.5;

    // Left terrace bonsai (classic emerald pine style)
    this._drawBonsaiTree(ctx, {
      x: width * 0.2,
      y: height * 0.58,
      scale: Math.min(width, height) / 720,
      trunkColor: '#5c402c',
      foliageColors: ['#3d7a47', '#569c58', '#78bf6e'],
      sway,
      flip: false,
    });

    // Right terrace bonsai (warm blossom accent)
    this._drawBonsaiTree(ctx, {
      x: width * 0.79,
      y: height * 0.54,
      scale: (Math.min(width, height) / 720) * 0.92,
      trunkColor: '#543a28',
      foliageColors: ['#d46a7e', '#e88b9c', '#f7b2be'],
      sway: -sway * 0.8,
      flip: true,
    });

    // Small foreground accent bonsai on center-left
    this._drawBonsaiTree(ctx, {
      x: width * 0.24,
      y: height * 0.72,
      scale: (Math.min(width, height) / 720) * 0.65,
      trunkColor: '#664732',
      foliageColors: ['#4a874e', '#65ab61', '#88cc7c'],
      sway: sway * 0.6,
      flip: false,
    });

    // Decorative zen stones
    this._drawStone(ctx, width * 0.34, height * 0.72, 26, 16, '#8c948e', '#a9b2ab');
    this._drawStone(ctx, width * 0.37, height * 0.725, 14, 10, '#737a75', '#8e9690');
    this._drawStone(ctx, width * 0.68, height * 0.72, 22, 14, '#848c86', '#a2aba4');
    this._drawStone(ctx, width * 0.14, height * 0.88, 30, 18, '#7a827c', '#98a19a');

    // Soft moss tufts
    this._drawMossTuft(ctx, width * 0.31, height * 0.72, 18);
    this._drawMossTuft(ctx, width * 0.64, height * 0.72, 22);
    this._drawMossTuft(ctx, width * 0.73, height * 0.54, 16);
  }

  _drawBonsaiTree(ctx, { x, y, scale, trunkColor, foliageColors, sway, flip }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -scale : scale, scale);

    // Ceramic bonsai pot
    ctx.fillStyle = '#3f5a66';
    ctx.strokeStyle = '#293c45';
    ctx.lineWidth = 2.5;
    this._roundRect(ctx, -34, -18, 68, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Pot rim
    ctx.fillStyle = '#4e6f7d';
    this._roundRect(ctx, -38, -22, 76, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Curved trunk & branches
    ctx.strokeStyle = trunkColor;
    ctx.lineCap = 'round';

    // Main S-curved trunk
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(-18, -55, 24, -85, 6 + sway * 0.4, -125);
    ctx.stroke();

    // Left curved branch
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-4, -72);
    ctx.quadraticCurveTo(-36, -82, -52 + sway * 0.6, -98);
    ctx.stroke();

    // Right curved branch
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(8, -94);
    ctx.quadraticCurveTo(38, -100, 50 + sway * 0.6, -114);
    ctx.stroke();

    // Foliage pads (layered clouds)
    this._drawFoliagePad(ctx, -52 + sway * 0.6, -102, 30, 16, foliageColors);
    this._drawFoliagePad(ctx, 50 + sway * 0.6, -118, 28, 15, foliageColors);
    this._drawFoliagePad(ctx, 6 + sway * 0.4, -134, 42, 22, foliageColors);

    ctx.restore();
  }

  _drawFoliagePad(ctx, cx, cy, rx, ry, colors) {
    const [dark, mid, light] = colors;

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.ellipse(cx - 3, cy, rx * 0.88, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 4, rx * 0.58, ry * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawStone(ctx, x, y, rx, ry, baseColor, highlightColor) {
    ctx.save();
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = '#535955';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y - ry * 0.45, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.25, y - ry * 0.65, rx * 0.45, ry * 0.35, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawMossTuft(ctx, x, y, width) {
    ctx.save();
    ctx.fillStyle = '#5c9449';
    ctx.beginPath();
    ctx.arc(x - width * 0.25, y - 3, width * 0.28, Math.PI, 0);
    ctx.arc(x + width * 0.05, y - 4, width * 0.34, Math.PI, 0);
    ctx.arc(x + width * 0.32, y - 2, width * 0.24, Math.PI, 0);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draws wooden centrifuge machinery on the main terrace.
   */
  drawMachinery(ctx, width, height, time) {
    const cx = width * 0.5;
    const baseY = height * 0.72;
    const scale = Math.min(width, height) / 720;

    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);

    // Wooden A-frame support legs
    ctx.strokeStyle = '#4f3522';
    ctx.fillStyle = '#8c5e3c';
    ctx.lineWidth = 3;

    // Left leg
    ctx.beginPath();
    ctx.moveTo(-64, 0);
    ctx.lineTo(-14, -108);
    ctx.lineTo(-2, -108);
    ctx.lineTo(-48, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right leg
    ctx.beginPath();
    ctx.moveTo(64, 0);
    ctx.lineTo(14, -108);
    ctx.lineTo(2, -108);
    ctx.lineTo(48, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crossbar
    ctx.fillStyle = '#754d30';
    this._roundRect(ctx, -44, -46, 88, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Rotating wooden centrifuge wheel
    ctx.save();
    ctx.translate(0, -104);
    ctx.rotate(time * 0.65);

    const wheelRadius = 56;

    // Spokes
    ctx.strokeStyle = '#6e472b';
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * wheelRadius, Math.sin(angle) * wheelRadius);
      ctx.stroke();
    }

    // Outer wooden rim
    ctx.strokeStyle = '#9c6b45';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#4f3522';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius - 5, 0, Math.PI * 2);
    ctx.stroke();

    // Brass rivets on rim
    ctx.fillStyle = '#d4a64a';
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(
        Math.cos(angle) * wheelRadius,
        Math.sin(angle) * wheelRadius,
        3.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();

    // Center brass hub
    ctx.fillStyle = '#c9973e';
    ctx.strokeStyle = '#5c4218';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -104, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  _drawFloatingMotes(ctx, width, height, time) {
    ctx.save();
    for (const m of this.motes) {
      const x = ((m.xRatio * width + Math.sin(time * m.swayFreq + m.phase) * m.swayAmp) + width) % width;
      const y = (m.yRatio * height + time * m.speedY) % height;

      ctx.fillStyle = m.isBlossom
        ? 'rgba(247, 178, 190, 0.75)'
        : 'rgba(255, 250, 220, 0.65)';
      ctx.beginPath();
      ctx.arc(x, y, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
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
