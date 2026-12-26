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
    this.environment = new GardenEnvironment();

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
      case GameState.PLAYING:
        // Active gameplay updates will go here
        break;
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

    switch (this.state) {
      case GameState.MENU:
        this._renderOverlay(
          'BONSAI CENTRIFUGE',
          'Press ENTER or SPACE to Start'
        );
        break;

      case GameState.PLAYING:
        this._renderPlayingHUD();
        break;

      case GameState.PAUSED:
        this._renderPlayingHUD();
        this._renderOverlay('PAUSED', 'Press P or ESC to Resume');
        break;

      case GameState.LEVEL_COMPLETE:
        this._renderOverlay(
          'LEVEL COMPLETE',
          'Press ENTER or SPACE to Continue'
        );
        break;

      case GameState.GAME_OVER:
        this._renderOverlay('GAME OVER', 'Press ENTER or SPACE to Retry');
        break;
    }
  }

  _renderPlayingHUD() {
    const { ctx } = this;
    ctx.fillStyle = '#8fa892';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`STATE: ${this.state}`, 20, 20);
    ctx.fillText('Press P or ESC to Pause', 20, 42);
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
