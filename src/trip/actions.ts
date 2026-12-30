import { createContext } from 'react';

/** What a trip can do from inside a game: go straight to another one, or open the passport at the new stamp. */
export const TripActions = createContext<{ go: (id: string) => void; getStamp: () => void }>({ go: () => {}, getStamp: () => {} });
