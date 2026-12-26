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
    this.totalToSpawn = 12;
    this.spawnedCount = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 0.85; // seconds between spawns
  }

  /**
   * Resets the ore system for a new level.
   */
  reset(totalOreCount) {
    this.ores = [];
    this.totalToSpawn = totalOreCount;
    this.spawnedCount = 0;
    this.spawnTimer = 0.2; // Spawn first ore quickly
  }

  /**
   * Spawns a single ore particle from the top input supply area.
   */
  spawnOre() {
    const isHeavy = Math.random() < 0.5;
    const type = isHeavy ? OreType.HEAVY : OreType.LIGHT;

    this.ores.push({
      x: (Math.random() - 0.5) * 26,
      y: -158,
      vx: (Math.random() - 0.5) * 18,
      vy: 45 + Math.random() * 20,
      type,
      radius: isHeavy ? 10 : 8,
      collected: false,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3,
    });

    this.spawnedCount += 1;
  }

  /**
   * Updates ore spawning, movement through the centrifuge, and collection status.
   * Returns the number of newly collected ores this frame.
   */
  update(dt, angularVelocity) {
    // Handle spawning from input supply
    if (this.spawnedCount < this.totalToSpawn) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnOre();
        this.spawnTimer = this.spawnInterval;
      }
    }

    let newlyCollected = 0;

    for (const ore of this.ores) {
      if (ore.collected) continue;

      const dist = Math.hypot(ore.x, ore.y);

      if (ore.y < -104 && dist > 102) {
        // Falling from input supply chute into the drum
        ore.vy += 120 * dt;
      } else if (dist <= 102) {
        // Inside the rotating density drum: swirl with angularVelocity + centrifugal drift
        const tangentX = -ore.y;
        const tangentY = ore.x;
        const norm = Math.max(1, dist);

        // Tangential swirl from centrifuge rotation
        const swirlSpeed = angularVelocity * dist * 0.9;
        ore.vx += ((tangentX / norm) * swirlSpeed - ore.vx) * 2.5 * dt;
        ore.vy += ((tangentY / norm) * swirlSpeed - ore.vy) * 2.5 * dt;

        // Centrifugal outward drift (heavy ores drift outward faster)
        const outwardForce = ore.type === OreType.HEAVY ? 48 : 28;
        ore.vx += (ore.x / norm) * outwardForce * dt;
        ore.vy += (ore.y / norm) * outwardForce * dt;
      } else {
        // In outer collector ring / exiting through output chutes
        ore.vy += 140 * dt;
        ore.vx += (ore.x >= 0 ? 1 : -1) * 35 * dt;
      }

      ore.x += ore.vx * dt;
      ore.y += ore.vy * dt;
      ore.rotation += ore.spin * dt;

      // Mark collected once ore exits through the lower collector/chute zone
      if (dist > 142 && ore.y > 24) {
        ore.collected = true;
        newlyCollected += 1;
      }
    }

    return newlyCollected;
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

    ctx.restore();
  }

  _drawInputSupply(ctx) {
    ctx.save();
    ctx.fillStyle = '#754d30';
    ctx.strokeStyle = '#3d2716';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(-28, -182);
    ctx.lineTo(28, -182);
    ctx.lineTo(18, -148);
    ctx.lineTo(-18, -148);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c9973e';
    ctx.fillRect(-30, -186, 60, 6);
    ctx.strokeRect(-30, -186, 60, 6);
    ctx.restore();
  }

  _drawOre(ctx, ore) {
    ctx.save();
    ctx.translate(ore.x, ore.y);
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
