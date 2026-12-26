/**
 * Bonsai Centrifuge — Ore Generation & Movement System
 * Spawns mixed ore particles from the input supply area and moves them
 * through the rotating centrifuge system.
 */

const OreType = Object.freeze({
  HEAVY: 'HEAVY', // Copper/amber hexagonal crystal
  LIGHT: 'LIGHT', // Jade/emerald circular pearl
});

class OreSystem {
  constructor() {
    this.ores = [];
    this.effects = [];
    this.totalToSpawn = 12;
    this.spawnedCount = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 0.85; // seconds between spawns
    this.splitSupply = false;
    this.activeLane = 'LEFT';
    this.lanePulse = 0;
  }

  /**
   * Resets the ore system for a new level.
   */
  reset(totalOreCount, splitSupply = false) {
    this.ores = [];
    this.effects = [];
    this.totalToSpawn = totalOreCount;
    this.spawnedCount = 0;
    this.spawnTimer = 0.2; // Spawn first ore quickly
    this.splitSupply = splitSupply;
  }

  /**
   * Spawns a single ore particle from the input supply area (single or split lanes).
   */
  spawnOre() {
    const isHeavy = Math.random() < (this.splitSupply ? 0.55 : 0.5);
    const type = isHeavy ? OreType.HEAVY : OreType.LIGHT;
    const laneIndex = this.spawnedCount % 2;
    const laneOffset = this.splitSupply ? (laneIndex === 0 ? -46 : 46) : 0;
    this.activeLane = laneIndex === 0 ? 'LEFT' : 'RIGHT';
    this.lanePulse = 0.5;

    this.ores.push({
      x: laneOffset + (Math.random() - 0.5) * 14,
      y: -158,
      vx: this.splitSupply ? (laneIndex === 0 ? 12 : -12) : (Math.random() - 0.5) * 18,
      vy: 45 + Math.random() * 20,
      type,
      density: isHeavy ? 1.0 : 0.45,
      radius: isHeavy ? 10 : 8,
      collected: false,
      collecting: false,
      processed: false,
      collectProgress: 0,
      collectStartX: 0,
      collectStartY: 0,
      collectTargetX: 0,
      collectTargetY: 0,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3,
    });

    this.spawnedCount += 1;
  }

  /**
   * Updates ore spawning, movement through the centrifuge, and separation logic.
   * Returns { correct, incorrect } counts for this frame.
   */
  update(dt, angularVelocity) {
    if (this.lanePulse > 0) {
      this.lanePulse = Math.max(0, this.lanePulse - dt);
    }

    // Handle spawning from input supply
    if (this.spawnedCount < this.totalToSpawn) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnOre();
        this.spawnTimer = this.spawnInterval;
      }
    }

    let leftCorrect = 0;
    let rightCorrect = 0;
    let incorrect = 0;
    const drumInnerR = 102;
    const spinSpeedSq = angularVelocity * angularVelocity;
    const damping = Math.exp(-3.2 * dt);

    for (const ore of this.ores) {
      if (ore.collected) continue;

      // Animate collected ore disappearing into its output chute
      if (ore.collecting) {
        ore.collectProgress = Math.min(1, ore.collectProgress + dt * 2.8);
        const t = ore.collectProgress;
        ore.x = ore.collectStartX + (ore.collectTargetX - ore.collectStartX) * t;
        ore.y = ore.collectStartY + (ore.collectTargetY - ore.collectStartY) * t;
        ore.rotation += ore.spin * 2 * dt;
        if (t >= 1) {
          ore.collected = true;
        }
        continue;
      }

      const dist = Math.hypot(ore.x, ore.y);

      if (ore.y < -104 && dist > drumInnerR) {
        // Falling from input supply chute into the drum
        ore.vy += 120 * dt;
      } else if (dist <= drumInnerR) {
        // Inside the rotating density drum
        const norm = Math.max(1, dist);
        const rx = ore.x / norm;
        const ry = ore.y / norm;
        const tx = -ry;
        const ty = rx;

        // 1. Rotational (tangential) force from drum spin
        const targetTanSpeed = angularVelocity * dist;
        const currentTanSpeed = ore.vx * tx + ore.vy * ty;
        const tanAccel = (targetTanSpeed - currentTanSpeed) * 4.5;
        ore.vx += tx * tanAccel * dt;
        ore.vy += ty * tanAccel * dt;

        // 2. Radial acceleration based on density & spin speed
        const targetRadius = ore.density > 0.7 ? 84 : 44;
        const radialError = targetRadius - dist;
        const radialAccel = radialError * (1.8 + spinSpeedSq * 0.9) * ore.density;
        ore.vx += rx * radialAccel * dt;
        ore.vy += ry * radialAccel * dt;

        // 3. Smooth friction / damping
        ore.vx *= damping;
        ore.vy *= damping;
      } else {
        // In outer collector ring / exiting through output chutes
        ore.vy += 140 * dt;
        ore.vx += (ore.x >= 0 ? 1 : -1) * 35 * dt;
      }

      ore.x += ore.vx * dt;
      ore.y += ore.vy * dt;
      ore.rotation += ore.spin * dt;

      // 4. Drum wall collision (keep ores inside drum unless exiting)
      const newDist = Math.hypot(ore.x, ore.y);
      if (dist <= drumInnerR && newDist + ore.radius > drumInnerR) {
        const nx = ore.x / Math.max(1, newDist);
        const ny = ore.y / Math.max(1, newDist);
        const maxR = drumInnerR - ore.radius;
        ore.x = nx * maxR;
        ore.y = ny * maxR;

        const radialVel = ore.vx * nx + ore.vy * ny;
        if (radialVel > 0) {
          ore.vx -= 1.35 * radialVel * nx;
          ore.vy -= 1.35 * radialVel * ny;
        }
      }

      // 5. Collision detection with outer collector ring zones (Left = HEAVY, Right = LIGHT)
      if (!ore.processed && newDist > 112 && ore.y > 10) {
        ore.processed = true;
        const inLeftChute = ore.x < 0;
        const isCorrect =
          (ore.type === OreType.HEAVY && inLeftChute) ||
          (ore.type === OreType.LIGHT && !inLeftChute);

        if (isCorrect) {
          if (inLeftChute) leftCorrect += 1;
          else rightCorrect += 1;
          ore.collecting = true;
          ore.collectProgress = 0;
          ore.collectStartX = ore.x;
          ore.collectStartY = ore.y;
          ore.collectTargetX = inLeftChute ? -185 : 185;
          ore.collectTargetY = 115;
          this._spawnEffect(ore.x, ore.y, true);
        } else {
          ore.collected = true;
          incorrect += 1;
          this._spawnEffect(ore.x, ore.y, false);
        }
      } else if (!ore.processed && (newDist > 260 || ore.y > 220)) {
        // Out-of-bounds ore loss
        ore.processed = true;
        ore.collected = true;
        incorrect += 1;
      }
    }

    // 6. Pairwise ore-to-ore collision resolution (2 iterations for stability)
    this._resolveOreCollisions();
    this._resolveOreCollisions();

    // Prune fully collected ores to keep particle array small
    if (this.ores.length > 24) {
      this.ores = this.ores.filter((o) => !o.collected);
    }

    // 7. Update visual effects
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.age += dt;
      fx.y -= 28 * dt;
      if (fx.age >= fx.duration) {
        this.effects.splice(i, 1);
      }
    }

    return { leftCorrect, rightCorrect, incorrect };
  }

  _spawnEffect(x, y, isSuccess) {
    this.effects.push({
      x,
      y,
      isSuccess,
      age: 0,
      duration: 0.75,
    });
  }

  /**
   * Resolves pairwise circle collisions between active ores.
   */
  _resolveOreCollisions() {
    const count = this.ores.length;
    for (let i = 0; i < count; i++) {
      const a = this.ores[i];
      if (a.collected) continue;

      for (let j = i + 1; j < count; j++) {
        const b = this.ores[j];
        if (b.collected) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;

        if (distSq > 0 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;

          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
        }
      }
    }
  }

  /**
   * Renders the input supply hopper and all active ore particles.
   */
  render(ctx, width, height) {
    const cx = width * 0.5;
    const cy = height * 0.52;
    const scale = Math.min(width, height) / 720;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    this._drawInputSupply(ctx);

    for (const ore of this.ores) {
      if (!ore.collected) {
        this._drawOre(ctx, ore);
      }
    }

    this._drawEffects(ctx);

    ctx.restore();
  }

  _drawEffects(ctx) {
    for (const fx of this.effects) {
      const t = fx.age / fx.duration;
      const alpha = Math.max(0, 1 - t);
      const radius = 12 + t * 22;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.isSuccess ? '#6ee08a' : '#e05a5a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = fx.isSuccess ? '#a8f0c6' : '#ff9999';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fx.isSuccess ? '+1' : '✕', fx.x, fx.y - 6);
      ctx.restore();
    }
  }

  _drawInputSupply(ctx) {
    const lanes = this.splitSupply
      ? [
          { ox: -46, id: 'LEFT' },
          { ox: 46, id: 'RIGHT' },
        ]
      : [{ ox: 0, id: 'LEFT' }];

    for (const lane of lanes) {
      const isActive = this.lanePulse > 0 && (!this.splitSupply || this.activeLane === lane.id);
      ctx.save();
      ctx.translate(lane.ox, 0);
      ctx.fillStyle = '#754d30';
      ctx.strokeStyle = isActive ? '#f5b873' : '#3d2716';
      ctx.lineWidth = isActive ? 3.5 : 2.5;

      ctx.beginPath();
      ctx.moveTo(-24, -182);
      ctx.lineTo(24, -182);
      ctx.lineTo(15, -148);
      ctx.lineTo(-15, -148);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isActive ? '#f5b873' : '#c9973e';
      ctx.fillRect(-26, -186, 52, 6);
      ctx.strokeRect(-26, -186, 52, 6);
      ctx.restore();
    }
  }

  _drawOre(ctx, ore) {
    ctx.save();
    ctx.translate(ore.x, ore.y);
    if (ore.collecting) {
      const s = Math.max(0.1, 1 - ore.collectProgress * 0.85);
      ctx.scale(s, s);
      ctx.globalAlpha = Math.max(0, 1 - ore.collectProgress * 0.6);
    }
    ctx.rotate(ore.rotation);

    if (ore.type === OreType.HEAVY) {
      // Copper/amber hexagonal crystal
      ctx.fillStyle = '#d97736';
      ctx.strokeStyle = '#6e3410';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * ore.radius;
        const py = Math.sin(a) * ore.radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f5b873';
      ctx.beginPath();
      ctx.arc(-ore.radius * 0.25, -ore.radius * 0.25, ore.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Jade/emerald circular pearl
      ctx.fillStyle = '#4eb87a';
      ctx.strokeStyle = '#1f5e39';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, ore.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a8f0c6';
      ctx.beginPath();
      ctx.arc(-ore.radius * 0.3, -ore.radius * 0.3, ore.radius * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
