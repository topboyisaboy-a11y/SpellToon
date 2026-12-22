
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GameDifficulty = 'beginner' | 'growing' | 'challenge';

interface GameSettings {
  difficulty: GameDifficulty;
  setDifficulty: (difficulty: GameDifficulty) => void;
}

export const useGameSettings = create<GameSettings>()(
  persist(
    (set) => ({
      difficulty: 'beginner',

      setDifficulty: (difficulty) => set({ difficulty }),
    }),
    {
      name: 'spelltune-game-settings',
    }
  )
);

export const DIFFICULTY_LEVELS = {
  beginner: {
    label: 'Beginner',
    description: 'Picture recognition, simple matching and helpful guidance.',
  },
  growing: {
    label: 'Growing',
    description: 'More choices, ingredient identification and simple reasoning.',
  },
  challenge: {
    label: 'Challenge',
    description: 'Advanced questions, multiple answers and problem-solving.',
  },
} as const;
