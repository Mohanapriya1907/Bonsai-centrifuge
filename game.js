/**
 * Bonsai Centrifuge — Core Game Foundation
 */

const GameState = Object.freeze({
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  PAUSED: 'PAUSED',
});

class BonsaiCentrifuge {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error(`Canvas element #${canvasId} not found.`);
    }

    this.ctx = this.canvas.getContext('2d');
    this.state = GameState.MENU;
    this.menuSubState = 'MAIN'; // 'MAIN' | 'LEVEL_SELECT' | 'INSTRUCTIONS'
    this.environment = new GardenEnvironment();
    this.centrifuge = new CentrifugeMachinery();
    this.oreSystem = new OreSystem();
    this.obstacles = new BranchObstacleSystem();
    this.sound = new SoundManager();
    this.ui = new GameUI();

    // Game & HUD state
    this.currentLevel = 1;
    this.maxLevels = 6;
    this.soundEnabled = true;
    this.collectedOre = 0;
    this.remainingOre = 12;
    this.leftChuteCount = 0;
    this.rightChuteCount = 0;
    this.chuteCapacity = 6;
    this.chuteTarget = 4;
    this.timerSeconds = 120;
    this.levelElapsed = 0;
    this.failReason = '';

    this.width = 0;
    this.height = 0;
    this.dpr = window.devicePixelRatio || 1;

    // Timing for 60 FPS loop
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.fps = 60;
    this.rafId = null;

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.ui.handleMouseMove(e.clientX - rect.left, e.clientY - rect.top, this.canvas);
    });
    this.canvas.addEventListener('mousedown', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (this.ui.handleMouseDown(e.clientX - rect.left, e.clientY - rect.top)) {
        this.sound.playClick();
      }
    });
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const rect = this.canvas.getBoundingClientRect();
        const touch = e.touches[0];
        if (this.ui.handleMouseDown(touch.clientX - rect.left, touch.clientY - rect.top)) {
          e.preventDefault();
          this.sound.playClick();
        }
      }
    }, { passive: false });
    this.canvas.addEventListener('wheel', (e) => {
      if (this.state === GameState.PLAYING) {
        e.preventDefault();
        this.centrifuge.adjustSpeed(e.deltaY < 0 ? 0.25 : -0.25);
        this.sound.playRotate();
      }
    }, { passive: false });
  }

  resize() {
    this.dpr = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  setState(newState) {
    if (!Object.values(GameState).includes(newState)) {
      console.warn(`Invalid game state: ${newState}`);
      return;
    }
    this.state = newState;
  }

  handleKeyDown(e) {
    if (e.code === 'Enter' || e.code === 'Space') {
      if (this.state === GameState.MENU) {
        this.setState(GameState.PLAYING);
      } else if (
        this.state === GameState.LEVEL_COMPLETE ||
        this.state === GameState.GAME_OVER
      ) {
        this.setState(GameState.MENU);
      }
    } else if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.state === GameState.PLAYING) {
        this.setState(GameState.PAUSED);
      } else if (this.state === GameState.PAUSED) {
        this.setState(GameState.PLAYING);
      }
    } else if (e.code === 'KeyR' && this.state !== GameState.MENU) {
      this.startLevel(this.currentLevel);
    } else if (this.state === GameState.PLAYING) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        this.centrifuge.setDirection(-1);
        this.sound.playRotate();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        this.centrifuge.setDirection(1);
        this.sound.playRotate();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        this.centrifuge.adjustSpeed(0.25);
        this.sound.playRotate();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.centrifuge.adjustSpeed(-0.25);
        this.sound.playRotate();
      }
    }
  }

  start() {
    this.lastTime = performance.now();
    const loop = (now) => {
      const rawDt = (now - this.lastTime) / 1000;
      const dt = Math.min(rawDt, 0.1); // Clamp dt to prevent spikes on tab switch
      this.lastTime = now;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  update(dt) {
    if (this.state !== GameState.PAUSED) {
      this.elapsedTime += dt;
    }

    switch (this.state) {
      case GameState.MENU:
        break;
      case GameState.PLAYING: {
        this.levelElapsed += dt;
        this.timerSeconds = Math.max(0, this.timerSeconds - dt);
        this.centrifuge.update(dt);
        this.obstacles.update(dt, this.elapsedTime);
        const { leftCorrect, rightCorrect, incorrect } = this.oreSystem.update(
          dt,
          this.centrifuge.angularVelocity
        );
        this.obstacles.applyInterference(this.oreSystem.ores);
        const processed = leftCorrect + rightCorrect + incorrect;
        if (processed > 0) {
          this.leftChuteCount += leftCorrect;
          this.rightChuteCount += rightCorrect;
          this.collectedOre = this.leftChuteCount + this.rightChuteCount;
          this.remainingOre = Math.max(0, this.remainingOre - processed);
        }

        if (leftCorrect + rightCorrect > 0) {
          this.sound.playCollect();
        }
        if (incorrect > 0) {
          this.sound.playIncorrect();
        }

        const bothTargetsMet =
          this.leftChuteCount >= this.chuteTarget &&
          this.rightChuteCount >= this.chuteTarget;

        if (bothTargetsMet) {
          this.sound.playLevelComplete();
          this.setState(GameState.LEVEL_COMPLETE);
        } else if (this.timerSeconds <= 0) {
          this.failReason = 'Time Expired!';
          this.sound.playGameOver();
          this.setState(GameState.GAME_OVER);
        } else if (this.remainingOre <= 0) {
          this.failReason = 'Out of Ore — Chute Targets Not Met!';
          this.sound.playGameOver();
          this.setState(GameState.GAME_OVER);
        }
        break;
      }
      case GameState.PAUSED:
        break;
      case GameState.LEVEL_COMPLETE:
        break;
      case GameState.GAME_OVER:
        break;
    }
  }

  render() {
    const { ctx, width, height } = this;

    // Render the illustrated miniature bonsai garden environment
    this.environment.render(ctx, width, height, this.elapsedTime);

    // Render central centrifuge machinery and ores during active/paused states
    if (
      this.state === GameState.PLAYING ||
      this.state === GameState.PAUSED ||
      this.state === GameState.LEVEL_COMPLETE ||
      this.state === GameState.GAME_OVER
    ) {
      this.centrifuge.render(ctx, width, height, this.elapsedTime);
      this.obstacles.render(ctx, width, height, this.elapsedTime);
      this.oreSystem.render(ctx, width, height);
    }

    switch (this.state) {
      case GameState.MENU:
        if (this.menuSubState === 'LEVEL_SELECT') {
          this.ui.renderLevelSelect(ctx, width, height, {
            currentLevel: this.currentLevel,
            maxLevels: this.maxLevels,
            onSelectLevel: (lvl) => {
              this.currentLevel = lvl;
              this.menuSubState = 'MAIN';
            },
            onBack: () => {
              this.menuSubState = 'MAIN';
            },
          });
        } else if (this.menuSubState === 'INSTRUCTIONS') {
          this.ui.renderInstructions(ctx, width, height, {
            onBack: () => {
              this.menuSubState = 'MAIN';
            },
          });
        } else {
          this.ui.renderMainMenu(ctx, width, height, {
            soundEnabled: this.soundEnabled,
            currentLevel: this.currentLevel,
            onPlay: () => this.startLevel(this.currentLevel),
            onLevelSelect: () => {
              this.menuSubState = 'LEVEL_SELECT';
            },
            onInstructions: () => {
              this.menuSubState = 'INSTRUCTIONS';
            },
            onToggleSound: () => {
              this.soundEnabled = !this.soundEnabled;
              this.sound.enabled = this.soundEnabled;
            },
          });
        }
        break;

      case GameState.PLAYING:
        this.ui.renderHUD(ctx, width, height, {
          level: this.currentLevel,
          collectedOre: this.collectedOre,
          remainingOre: this.remainingOre,
          leftChute: this.leftChuteCount,
          rightChute: this.rightChuteCount,
          chuteTarget: this.chuteTarget,
          timerSeconds: this.timerSeconds,
          onPause: () => this.setState(GameState.PAUSED),
        });
        this.ui.renderCentrifugeControls(ctx, width, height, {
          direction: this.centrifuge.direction,
          speed: this.centrifuge.speed,
          minSpeed: this.centrifuge.minSpeed,
          maxSpeed: this.centrifuge.maxSpeed,
          onCCW: () => this.centrifuge.setDirection(-1),
          onCW: () => this.centrifuge.setDirection(1),
          onSlower: () => this.centrifuge.adjustSpeed(-0.25),
          onFaster: () => this.centrifuge.adjustSpeed(0.25),
        });
        if (this.currentLevel === 1) {
          this.ui.renderTutorialHint(ctx, width, this._getLevel1Hint());
        }
        break;

      case GameState.PAUSED:
        this.ui.renderHUD(ctx, width, height, {
          level: this.currentLevel,
          collectedOre: this.collectedOre,
          remainingOre: this.remainingOre,
          leftChute: this.leftChuteCount,
          rightChute: this.rightChuteCount,
          chuteTarget: this.chuteTarget,
          timerSeconds: this.timerSeconds,
          onPause: () => {},
        });
        this.ui.renderPauseOverlay(ctx, width, height, {
          onResume: () => this.setState(GameState.PLAYING),
          onRestart: () => this.startLevel(this.currentLevel),
          onMainMenu: () => {
            this.menuSubState = 'MAIN';
            this.setState(GameState.MENU);
          },
        });
        break;

      case GameState.LEVEL_COMPLETE:
        this.ui.renderLevelComplete(ctx, width, height, {
          level: this.currentLevel,
          leftChute: this.leftChuteCount,
          rightChute: this.rightChuteCount,
          chuteTarget: this.chuteTarget,
          timeRemaining: this.timerSeconds,
          time: this.elapsedTime,
          onContinue: () => this.startLevel(this.currentLevel + 1),
          onMainMenu: () => {
            this.menuSubState = 'MAIN';
            this.setState(GameState.MENU);
          },
        });
        break;

      case GameState.GAME_OVER:
        this.ui.renderGameOver(ctx, width, height, {
          level: this.currentLevel,
          leftChute: this.leftChuteCount,
          rightChute: this.rightChuteCount,
          chuteTarget: this.chuteTarget,
          failReason: this.failReason,
          onRetry: () => this.startLevel(this.currentLevel),
          onMainMenu: () => {
            this.menuSubState = 'MAIN';
            this.setState(GameState.MENU);
          },
        });
        break;
    }
  }

  startLevel(level) {
    this.currentLevel = level;
    this.collectedOre = 0;
    this.remainingOre = level === 1 ? 10 : 12 + level * 2;
    this.leftChuteCount = 0;
    this.rightChuteCount = 0;
    this.chuteCapacity = Math.ceil(this.remainingOre / 2);
    this.chuteTarget = level === 1 ? 4 : Math.max(5, Math.ceil(this.chuteCapacity * 0.75));
    this.timerSeconds = level === 1 ? 120 : Math.max(60, 90 - (level - 1) * 15);
    this.levelElapsed = 0;
    this.failReason = '';
    this.centrifuge.reset();
    this.centrifuge.setLevel(level);
    this.oreSystem.spawnInterval = level === 1 ? 1.1 : 0.72;
    this.oreSystem.reset(this.remainingOre, level >= 2);
    this.obstacles.reset(level);
    this.setState(GameState.PLAYING);
  }

  _getLevel1Hint() {
    if (this.levelElapsed < 8) {
      return 'Controls: Use ◄/► (A/D) to spin CCW/CW, and ▲/▼ (W/S) or scroll to adjust speed.';
    }
    if (this.levelElapsed < 16) {
      return 'Ore Separation: Heavy (amber) ores drift outward; Light (jade) ores stay near the center.';
    }
    if (this.levelElapsed < 24) {
      return 'Collector Rings: Guide Heavy ores to the Left Chute and Light ores to the Right Chute!';
    }
    return null;
  }

  _renderCenteredMessage(title, subtitle) {
    const { ctx, width, height } = this;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#d8e6d5';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(title, width / 2, height / 2 - 20);

    ctx.fillStyle = '#8fa892';
    ctx.font = '18px sans-serif';
    ctx.fillText(subtitle, width / 2, height / 2 + 28);
  }

  _renderOverlay(title, subtitle) {
    const { ctx, width, height } = this;
    ctx.fillStyle = 'rgba(15, 20, 16, 0.72)';
    ctx.fillRect(0, 0, width, height);
    this._renderCenteredMessage(title, subtitle);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new BonsaiCentrifuge('gameCanvas');
  game.start();
});
