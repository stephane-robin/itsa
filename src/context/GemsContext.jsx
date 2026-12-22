import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { listGemEvents, addGemEvent, listLevels, addLevel } from '../services/gemsService.js';
import { listResults } from '../services/resultsService.js';
import { globalPercentage } from '../domain/stats.js';
import {
  REVISION_GEMS, WEEK_GEMS, MISSED_DAY_GEMS, LOW_QUIZ_LIMIT,
  quizGems, clampAmount, totalGems, toDay, weekDays, missedDays,
  completedWeeks, newLevels, highestLevel,
} from '../domain/gems.js';

const GemsContext = createContext(null);
const TOAST_DURATION = 5000;

const signed = (n) => (n > 0 ? `+${n}` : `${n}`.replace('-', '−'));

/**
 * Gems, flammes et niveaux, partagés par toute l'appli.
 * - Connecté : chaque gain / retrait est enregistré dans Supabase.
 * - Non connecté : les gains sont seulement annoncés par un toast.
 */
export function GemsProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [events, setEvents] = useState([]);
  const [levels, setLevels] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [levelShown, setLevelShown] = useState(null);
  const eventsRef = useRef([]);
  const settledFor = useRef(null);

  // ----- toasts empilés (plusieurs messages peuvent se suivre) -----------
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
    return { ev, lv };
  }, []);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  // ----- écriture (connecté uniquement) -----------------------------------
  /** Enregistre un événement en respectant le plancher de 0. Renvoie le montant réel, ou null si déjà compté. */
  const record = useCallback(async (kind, key, amount, day) => {
    const current = totalGems(eventsRef.current);
    const real = clampAmount(current, amount);
    const saved = await addGemEvent({ key, kind, amount: real, day });
    if (!saved) return null;
    eventsRef.current = [...eventsRef.current, saved];
    setEvents(eventsRef.current);
    return real;
  }, []);

  /** Vérifie si un nouveau niveau est atteint ; si oui, l'enregistre et affiche la page du niveau. */
  const checkLevels = useCallback(async () => {
    const [results, reached] = await Promise.all([listResults(), listLevels()]);
    const gained = newLevels(totalGems(eventsRef.current), globalPercentage(results), reached);
    for (const level of gained) await addLevel(level.id);
    if (gained.length) {
      setLevels([...reached, ...gained.map((l) => l.id)]);
      setLevelShown(gained[gained.length - 1]);
    }
  }, []);

  /** Semaine du jour entièrement validée ? -> +100 une seule fois. */
  const checkWeek = useCallback(async (day) => {
    const done = new Set(eventsRef.current.filter((e) => e.kind === 'revision').map((e) => e.day));
    const week = weekDays(day);
    if (!week.every((d) => done.has(d))) return;
    const gained = await record('week', `week:${week[0]}`, WEEK_GEMS, day);
    if (gained) pushToast('ok', `${signed(gained)} 💎 Ganze Woche geschafft! 🔥×7`);
  }, [record, pushToast]);

  /**
   * Bilan des jours passés (au chargement, connecté) :
   * jours sans révision -> −5 chacun, semaines complètes -> +100.
   * Le système démarre le jour de sa première utilisation (pas de rétroactivité).
   */
  const settle = useCallback(async () => {
    const today = toDay();
    let { ev } = await refresh();
    eventsRef.current = ev;
    let start = ev.find((e) => e.key === 'start');
    if (!start) {
      await record('start', 'start', 0, today);
      start = { day: today };
    }
    const revisionDays = eventsRef.current.filter((e) => e.kind === 'revision').map((e) => e.day);

    let lost = 0;
    let missedCount = 0;
    for (const day of missedDays(start.day, today, revisionDays)) {
      const real = await record('missed_day', `missed:${day}`, MISSED_DAY_GEMS, day);
      if (real !== null) {
        missedCount += 1;
        lost += real;
      }
    }
    if (missedCount) {
      const days = `${missedCount} Tag${missedCount > 1 ? 'e' : ''} ohne Wiederholung`;
      pushToast('error', lost < 0 ? `${signed(lost)} 💎 ${days}` : `${days} (0 💎 – Minimum erreicht)`);
    }
    for (const monday of completedWeeks(revisionDays)) {
      const gained = await record('week', `week:${monday}`, WEEK_GEMS, monday);
      if (gained) pushToast('ok', `${signed(gained)} 💎 Ganze Woche geschafft! 🔥×7`);
    }
    await checkLevels();
  }, [refresh, record, pushToast, checkLevels]);

  useEffect(() => {
    if (authLoading || !user || settledFor.current === user.id) return;
    settledFor.current = user.id;
    settle().catch((e) => pushToast('error', `Gems : ${e.message}`));
  }, [user, authLoading, settle, pushToast]);

  // ----- actions appelées par les pages ------------------------------------
  /** Fin d'un quiz. resultId = id du résultat enregistré (null si non connecté). */
  const quizFinished = useCallback(async (score, resultId) => {
    const gems = quizGems(score);
    const reason = score < LOW_QUIZ_LIMIT ? 'Quiz unter 50 %' : 'Quiz';
    if (!user || !resultId) {
      pushToast(gems < 0 ? 'error' : 'ok', `${signed(gems)} 💎 ${reason} (nicht gespeichert)`);
      return;
    }
    try {
      const real = await record('quiz', `quiz:${resultId}`, gems, toDay());
      if (real !== null) pushToast(real < 0 ? 'error' : 'ok', `${signed(real)} 💎 ${reason}`);
      await checkLevels();
    } catch (e) {
      pushToast('error', `Gems : ${e.message}`);
    }
  }, [user, record, pushToast, checkLevels]);

  /** Toutes les cartes d'une série de révision ont été retournées. */
  const revisionCompleted = useCallback(async () => {
    const reminder = () => pushToast('ok', '7 🔥 in einer Woche (Mo–So) = +100 💎');
    if (!user) {
      pushToast('ok', `${signed(REVISION_GEMS)} 💎 Wiederholung fertig 🔥 (nicht gespeichert)`);
      reminder();
      return;
    }
    try {
      const today = toDay();
      const real = await record('revision', `revision:${today}`, REVISION_GEMS, today);
      if (real === null) {
        pushToast('ok', 'Heute schon bestätigt 🔥');
        return;
      }
      pushToast('ok', `${signed(real)} 💎 Tag bestätigt 🔥`);
      reminder();
      await checkWeek(today);
      await checkLevels();
    } catch (e) {
      pushToast('error', `Gems : ${e.message}`);
    }
  }, [user, record, pushToast, checkWeek, checkLevels]);

  /** Fin d'une série "Geschlechter" : autant de gems que de bonnes réponses. */
  const genresFinished = useCallback(async (correct) => {
    if (!user) {
      pushToast('ok', `${signed(correct)} 💎 Geschlechter (nicht gespeichert)`);
      return;
    }
    try {
      const real = await record('genres', `genres:${Date.now()}`, correct, toDay());
      if (real !== null) pushToast('ok', `${signed(real)} 💎 Geschlechter`);
      await checkLevels();
    } catch (e) {
      pushToast('error', `Gems : ${e.message}`);
    }
  }, [user, record, pushToast, checkLevels]);

  const value = useMemo(() => {
    const revisionDays = events.filter((e) => e.kind === 'revision').map((e) => e.day);
    return {
      total: totalGems(events),
      revisionDays,
      level: highestLevel(levels),
      toasts,
      levelShown,
      closeLevel: () => setLevelShown(null),
      quizFinished,
      revisionCompleted,
      genresFinished,
    };
  }, [events, levels, toasts, levelShown, quizFinished, revisionCompleted, genresFinished]);

  return <GemsContext.Provider value={value}>{children}</GemsContext.Provider>;
}

export function useGems() {
  return useContext(GemsContext);
}
