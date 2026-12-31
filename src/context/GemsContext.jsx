import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { listGemEvents, addGemEvent, listLevels, addLevel } from '../services/gemsService.js';
import { listResults } from '../services/resultsService.js';
import { globalPercentage } from '../domain/stats.js';
import {
  WEEK_GEMS, MISSED_DAY_GEMS, ACTIVITY_LABELS,
  clampAmount, totalGems, toDay, weekDays, missedDays, flameDays,
  completedWeeks, newLevels, highestLevel,
} from '../domain/gems.js';

const GemsContext = createContext(null);
const TOAST_DURATION = 5000;

const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const WEEK_REMINDER = '7 🔥 dans la semaine (lun.–dim.) = +100 💎';

/**
 * Gems, flammes et niveaux, partagés par toute l'appli.
 * - Connecté : chaque gain / retrait est enregistré dans Supabase.
 * - Non connecté : les gains et la flamme sont seulement annoncés par un toast.
 */
export function GemsProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState([]);
  const [levels, setLevels] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [levelShown, setLevelShown] = useState(null);
  const eventsRef = useRef([]);
  const settledFor = useRef(null);

  // ----- toasts empilés --------------------------------------------------
  const pushToast = useCallback((type, text) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((list) => [...list, { id, type, text }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), TOAST_DURATION);
  }, []);

  // ----- lecture ----------------------------------------------------------
  const refresh = useCallback(async () => {
    const [ev, lv] = await Promise.all([listGemEvents(), listLevels()]);
    eventsRef.current = ev;
    setEvents(ev);
    setLevels(lv);
    return ev;
  }, []);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  // ----- écriture (connecté uniquement) -----------------------------------
  /** Enregistre un événement en respectant le plancher de 0. Renvoie le montant réel, ou null si déjà compté. */
  const record = useCallback(async (kind, key, amount, day) => {
    const real = clampAmount(totalGems(eventsRef.current), amount);
    const saved = await addGemEvent({ key, kind, amount: real, day });
    if (!saved) return null;
    eventsRef.current = [...eventsRef.current, saved];
    setEvents(eventsRef.current);
    return real;
  }, []);

  /** Nouveau niveau atteint ? -> enregistré et page du niveau affichée. */
  const checkLevels = useCallback(async () => {
    const [results, reached] = await Promise.all([listResults(), listLevels()]);
    const gained = newLevels(totalGems(eventsRef.current), globalPercentage(results), reached);
    for (const level of gained) await addLevel(level.id);
    if (gained.length) {
      setLevels([...reached, ...gained.map((l) => l.id)]);
      setLevelShown(gained[gained.length - 1]);
    }
  }, []);

  /** Les 7 flammes de la semaine de ce jour sont acquises ? -> +100 une seule fois. */
  const checkWeek = useCallback(async (day) => {
    const done = new Set(flameDays(eventsRef.current));
    const week = weekDays(day);
    if (!week.every((d) => done.has(d))) return;
    const gained = await record('week', `week:${week[0]}`, WEEK_GEMS, day);
    if (gained) pushToast('ok', `${signed(gained)} 💎 Semaine complète ! 🔥×7`);
  }, [record, pushToast]);

  /**
   * Bilan des jours passés, au chargement quand tu es connecté :
   * chaque jour sans flamme -> −10, chaque semaine complète -> +100.
   */
  const settle = useCallback(async () => {
    const today = toDay();
    const ev = await refresh();
    let start = ev.find((e) => e.key === 'start');
    if (!start) {
      await record('start', 'start', 0, today);
      start = { day: today };
    }
    const flames = flameDays(eventsRef.current);

    let lost = 0;
    let missedCount = 0;
    for (const day of missedDays(start.day, today, flames)) {
      const real = await record('missed_day', `missed:${day}`, MISSED_DAY_GEMS, day);
      if (real !== null) {
        missedCount += 1;
        lost += real;
      }
    }
    if (missedCount) {
      const days = `${missedCount} jour${missedCount > 1 ? 's' : ''} sans flamme`;
      pushToast('error', lost < 0 ? `${signed(lost)} 💎 ${days}` : `${days} (0 💎 : minimum atteint)`);
    }
    for (const monday of completedWeeks(flames)) {
      const gained = await record('week', `week:${monday}`, WEEK_GEMS, monday);
      if (gained) pushToast('ok', `${signed(gained)} 💎 Semaine complète ! 🔥×7`);
    }
    await checkLevels();
  }, [refresh, record, pushToast, checkLevels]);

  useEffect(() => {
    if (authLoading || !user || settledFor.current === user.id) return;
    settledFor.current = user.id;
    settle().catch((e) => pushToast('error', `Gems : ${e.message}`));
  }, [user, authLoading, settle, pushToast]);

  // ----- une seule action pour toutes les activités ----------------------
  /**
   * Fin d'une activité (Relier, Genres, Compléter, Réviser, Quiz).
   * - gems : montant calculé par la page avec les règles de domain/gems.js
   * - key  : identifiant unique facultatif (ex. "quiz:57"), sinon généré
   * Rapporte aussi la flamme du jour (une seule par jour, quelle que soit l'activité).
   */
  const finishActivity = useCallback(async ({ activity, gems, key }) => {
    const label = ACTIVITY_LABELS[activity] ?? activity;
    const type = (n) => (n < 0 ? 'error' : 'ok');

    if (!user) {
      pushToast(type(gems), `${signed(gems)} 💎 ${label} (non enregistré)`);
      pushToast('ok', '🔥 Flamme du jour (non enregistrée)');
      return;
    }
    try {
      const today = toDay();
      const real = await record(activity, key ?? `${activity}:${Date.now()}`, gems, today);
      if (real !== null) {
        const floor = gems < 0 && real > gems ? ' (minimum 0)' : '';
        pushToast(type(real), `${signed(real)} 💎 ${label}${floor}`);
      }
      const flame = await record('flame', `flame:${today}`, 0, today);
      if (flame !== null) {
        pushToast('ok', '🔥 Flamme du jour !');
        pushToast('ok', WEEK_REMINDER);
        await checkWeek(today);
      }
      await checkLevels();
    } catch (e) {
      pushToast('error', `Gems : ${e.message}`);
    }
  }, [user, record, pushToast, checkWeek, checkLevels]);

  const value = useMemo(() => {
    const flames = flameDays(events);
    return {
      total: totalGems(events),
      flameDays: flames,
      revisionDays: flames, // ancien nom, conservé pour WeekFlames
      level: highestLevel(levels),
      toasts,
      levelShown,
      closeLevel: () => setLevelShown(null),
      finishActivity,
      notify: pushToast, // toast libre : notify('ok' | 'error', 'texte')
    };
  }, [events, levels, toasts, levelShown, finishActivity, pushToast]);

  return <GemsContext.Provider value={value}>{children}</GemsContext.Provider>;
}

export function useGems() {
  return useContext(GemsContext);
}
