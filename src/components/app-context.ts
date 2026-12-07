/** Di file sendiri supaya context tidak dibuat ulang saat app-data.tsx di-hot-reload. */
import { createContext } from 'react';

import type { AppContextValue } from './app-data';

export const AppContext = createContext<AppContextValue | null>(null);
