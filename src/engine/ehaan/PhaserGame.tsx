
import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { FruitAdventureScene } from './games/fruits/FruitAdventureScene';

export default function PhaserGame() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || gameRef.current) {
      return;
    }

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: container.clientWidth || 900,
      height: container.clientHeight || 600,
      // the sea behind the canvas shows through
      transparent: true,

      // SPELLTUNE African Fruits Adventure
      scene: [FruitAdventureScene],

      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },

      render: {
        antialias: true,
        pixelArt: false,
      },
    });

    gameRef.current = game;

    return () => {
      if (gameRef.current === game) {
        gameRef.current = null;
      }

      game.destroy(true);
    };
  }, []);

  return <div ref={containerRef} className="phaser-game" />;
}
