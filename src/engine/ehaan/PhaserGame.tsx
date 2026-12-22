
import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { FruitAdventureScene } from './games/fruits/FruitAdventureScene';

interface PhaserGameProps {
  onExit: () => void;
}

export default function PhaserGame({ onExit }: PhaserGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const onExitRef = useRef(onExit);

  // Keep the latest callback without recreating the Phaser game.
  onExitRef.current = onExit;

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
      backgroundColor: '#fff7ed',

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

    const handleExit = () => {
      onExitRef.current();
    };

    game.events.on('spelltune:game-exit', handleExit);

    return () => {
      game.events.off('spelltune:game-exit', handleExit);

      if (gameRef.current === game) {
        gameRef.current = null;
      }

      game.destroy(true);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: '500px',
        overflow: 'hidden',
        borderRadius: '20px',
        background: '#fff7ed',
      }}
    />
  );
}
