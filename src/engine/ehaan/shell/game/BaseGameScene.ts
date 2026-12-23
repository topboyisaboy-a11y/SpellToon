import Phaser from 'phaser';
import { FONT, INK } from '../ui/theme';
import { speakAfterCurrent, fanfare } from '../audio/feedback';

// Abstract base for all mini-game scenes. Subclasses call super('SceneKey') and implement
// buildLayout() to populate the board. Everything else (celebrate, drag wiring)
// is provided here.

export abstract class BaseGameScene extends Phaser.Scene {

  // Subclasses must implement this — called on create(), after each celebrate(), and on resize.
  protected abstract buildLayout(): void;

  private rebuildTimer?: Phaser.Time.TimerEvent;
  private builtW = 0;
  private builtH = 0;

  create(): void {
    this.input.on('dragstart', this.onDragStart, this);
    this.input.on('drag',      this.onDrag,      this);
    this.input.on('drop',      this.onDrop,      this);
    this.input.on('dragend',   this.onDragEnd,   this);
    this.doBuild();
    // Reflow on orientation / window-size change (scenes are laid out from the live canvas size).
    this.scale.on('resize', this.scheduleRebuild, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.scheduleRebuild, this));
  }

  private doBuild(): void {
    this.tweens.killAll();
    this.children.removeAll(true);
    this.buildLayout();
    this.builtW = this.scale.width;
    this.builtH = this.scale.height;
  }

  /** Start a fresh round: clears the scene and re-runs buildLayout. */
  protected rebuild(): void {
    this.doBuild();
  }

  private scheduleRebuild(): void {
    if (this.scale.width === this.builtW && this.scale.height === this.builtH) return;
    this.rebuildTimer?.remove();
    this.rebuildTimer = this.time.delayedCall(120, () => this.doBuild());
  }

  /** Shared title text — called by subclasses from buildLayout(). */
  protected addTitle(text: string): void {
    const W = this.scale.width;
    const H = this.scale.height;
    const min = Math.min(W, H);
    const y = H * 0.09;
    this.add
      .text(W / 2, y, text, {
        fontFamily: FONT,
        fontSize: `${Math.round(Phaser.Math.Clamp(min * 0.075, 24, 42))}px`,
        color: '#ffffff',
        stroke: INK,
        strokeThickness: 8,
        fontStyle: '800',
        align: 'center',
        wordWrap: { width: W * 0.94 },
      })
      .setOrigin(0.5);
  }

  // ── celebration ──────────────────────────────────────────────────────────

  /** Boom-and-reshuffle. Override confettiPool for scene-specific confetti. */
  protected celebrate(confettiPool?: string[]): void {
    const W = this.scale.width;
    const H = this.scale.height;

    const banner = this.add
      .text(W / 2, H * 0.48, 'Yay! 🎉', {
        fontFamily: FONT,
        fontSize:  `${Math.round(Math.min(W, H) * 0.13)}px`,
        color: '#ffd84d',
        stroke: INK,
        strokeThickness: 10,
        fontStyle: '800',
      })
      .setOrigin(0.5)
      .setScale(0);
    this.tweens.add({ targets: banner, scale: 1, duration: 480, ease: 'Back.out' });
    fanfare();
    speakAfterCurrent('Great job!');

    const pool = confettiPool ?? ['🎉', '⭐', '✨', '💛', '🎈'];
    for (let i = 0; i < 28; i++) {
      const e = this.add
        .text(W / 2, H * 0.48, pool[i % pool.length], { fontSize: '40px' })
        .setOrigin(0.5);
      this.tweens.add({
        targets: e,
        x: Math.random() * W,
        y: H * 0.9 * Math.random(),
        angle: Math.random() * 360,
        alpha: { from: 1, to: 0 },
        duration: 900 + Math.random() * 600,
        ease: 'Cubic.out',
        onComplete: () => e.destroy(),
      });
    }

    this.time.delayedCall(2300, () => this.doBuild());
  }

  // ── drag hooks — subclasses override to handle game logic ───────────────

  protected onDragStart(
    _p: Phaser.Input.Pointer,
    obj: Phaser.GameObjects.Container,
  ): void {
    this.tweens.killTweensOf(obj);
    this.children.bringToTop(obj);
    this.tweens.add({ targets: obj, scale: 1.14, duration: 130, ease: 'Back.out' });
  }

  protected onDrag(
    _p: Phaser.Input.Pointer,
    obj: Phaser.GameObjects.Container,
    dragX: number,
    dragY: number,
  ): void {
    obj.x = dragX;
    obj.y = dragY;
  }

  protected onDrop(
    _p: Phaser.Input.Pointer,
    _obj: Phaser.GameObjects.Container,
    _zone: Phaser.GameObjects.Zone,
  ): void {
    // Override in subclass.
  }

  protected onDragEnd(
    _p: Phaser.Input.Pointer,
    _obj: Phaser.GameObjects.Container,
    _dropped: boolean,
  ): void {
    // Override in subclass.
  }

  // ── common tween helpers ─────────────────────────────────────────────────

  protected pop(obj: Phaser.GameObjects.Container): void {
    this.tweens.add({ targets: obj, scale: 0.7, duration: 120, yoyo: true });
  }

  protected wiggle(obj: Phaser.GameObjects.Container): void {
    this.tweens.add({
      targets: obj,
      angle: { from: -9, to: 9 },
      duration: 70,
      yoyo: true,
      repeat: 3,
      onComplete: () => obj.setAngle(0),
    });
  }

  protected shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}
