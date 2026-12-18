import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listResults } from '../services/resultsService.js';
import { countWords } from '../services/wordsService.js';
import { globalPercentage } from '../domain/stats.js';

const StatsContext = createContext(null);

/** Pourcentage global et nombre de mots, partagés par toutes les pages. */
export function StatsProvider({ children }) {
  const [stats, setStats] = useState({ global: null, tests: 0, words: 0, loading: true, error: null });

  const refresh = useCallback(async () => {
    try {
      const [results, words] = await Promise.all([listResults(), countWords()]);
      setStats({ global: globalPercentage(results), tests: results.length, words, loading: false, error: null });
    } catch (e) {
      setStats((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return <StatsContext.Provider value={{ ...stats, refresh }}>{children}</StatsContext.Provider>;
}

export function useStats() {
  return useContext(StatsContext);
}
