/**
 * Bonsai Centrifuge — Branch Knot Obstacles
 * Animated overgrowing branch knots that periodically obstruct centrifuge pathways
 * with clear warning indicators and gentle, temporary movement interference.
 */

class BranchObstacleSystem {
  constructor() {
    this.knots = [
      {
        angle: Math.PI * 0.88,
        dist: 116,
        radius: 16,
        cycleDuration: 9.0,
        phaseOffset: 0.0,
        state: 'DORMANT', // 'DORMANT' | 'WARNING' | 'ACTIVE'
        growth: 0,
      },
      {
        angle: Math.PI * 0.12,
        dist: 116,
        radius: 16,
        cycleDuration: 9.0,
        phaseOffset: 4.5,
        state: 'DORMANT',
        growth: 0,
      },
    ];
  }

  /**
   * Resets obstacle cycles for a new level.
   * Level 1 uses minimal obstacles for a beginner-friendly experience.
   */
  reset(level = 1) {
    this.knots.forEach((knot, idx) => {
      knot.state = 'DORMANT';
      knot.growth = 0;
      knot.enabled = level > 1 || idx === 0;
      knot.cycleDuration = level >= 2 ? 6.5 : 9.0;
    });
  }

  /**
   * Updates branch knot growth cycles and warning states.
   */
  update(dt, elapsedTime) {
    for (const knot of this.knots) {
      if (knot.enabled === false) continue;
      const t = (elapsedTime + knot.phaseOffset) % knot.cycleDuration;
      if (t < 4.0) {
        knot.state = 'DORMANT';
        knot.growth = Math.max(0, knot.growth - dt * 2.5);
      } else if (t < 5.8) {
        knot.state = 'WARNING';
        knot.growth = Math.max(0.15, knot.growth);
      } else {
        knot.state = 'ACTIVE';
        knot.growth = Math.min(1, knot.growth + dt * 2.5);
      }
    }
  }

  /**
   * Checks ore particles against active branch knots and applies temporary movement interference.
   */
  applyInterference(ores) {
    for (const knot of this.knots) {
      if (knot.state !== 'ACTIVE' || knot.growth < 0.5) continue;

      const kx = Math.cos(knot.angle) * knot.dist;
      const ky = Math.sin(knot.angle) * knot.dist;
      const hitR = knot.radius * knot.growth;

      for (const ore of ores) {
        if (ore.collected || ore.collecting) continue;

        const dx = ore.x - kx;
        const dy = ore.y - ky;
        const minDist = hitR + ore.radius;
        const distSq = dx * dx + dy * dy;

        if (distSq > 0 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;

          // Push ore gently out of the knot and dampen velocity temporarily
          ore.x = kx + nx * (minDist + 1);
          ore.y = ky + ny * (minDist + 1);
          ore.vx = ore.vx * 0.45 + nx * 35;
          ore.vy = ore.vy * 0.45 + ny * 35;
        }
      }
    }
  }

  /**
   * Renders branch knots and warning indicators.
   */
  render(ctx, width, height, time) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const scale = Math.min(width, height) / 720;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    for (const knot of this.knots) {
      const kx = Math.cos(knot.angle) * knot.dist;
      const ky = Math.sin(knot.angle) * knot.dist;

      if (knot.state === 'WARNING') {
        const pulse = 0.55 + Math.sin(time * 10) * 0.45;
        ctx.save();
        ctx.strokeStyle = `rgba(230, 126, 34, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(kx, ky, knot.radius + 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(230, 126, 34, ${pulse})`;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('!', kx, ky);
        ctx.restore();
      }

      if (knot.growth > 0.05) {
        const r = knot.radius * knot.growth;
        ctx.save();
        ctx.translate(kx, ky);

        // Gnarled wooden knot
        ctx.fillStyle = '#5c402c';
        ctx.strokeStyle = '#362213';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Smallsprouting leaves
        ctx.fillStyle = '#65ab61';
        ctx.beginPath();
        ctx.ellipse(-r * 0.6, -r * 0.5, r * 0.45, r * 0.25, -0.5, 0, Math.PI * 2);
        ctx.ellipse(r * 0.6, -r * 0.4, r * 0.45, r * 0.25, 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }

    ctx.restore();
  }
}
