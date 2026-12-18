import { useCallback, useEffect, useState } from 'react';

export const TOAST_DURATION = 5000; // 5 secondes

/**
 * Gère un toast : showToast('ok' | 'error', 'texte').
 * Le toast disparaît après 5 secondes ; un nouveau message relance le compte à rebours.
 */
export function useToast(duration = TOAST_DURATION) {
  const [toast, setToast] = useState(null); // { id, type, text }

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), duration);
    return () => clearTimeout(timer);
  }, [toast, duration]);

  const showToast = useCallback((type, text) => {
    setToast({ id: Date.now(), type, text });
  }, []);

  return { toast, showToast };
}