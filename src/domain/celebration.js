export const CONFETTI_THRESHOLD = 60; // score >= 60 % : confettis
export const FIREWORKS_THRESHOLD = 80; // score > 80 % : feu d'artifice

/** Type de célébration pour un score donné : 'fireworks', 'confetti' ou null. */
export function celebrationFor(score) {
  if (score > FIREWORKS_THRESHOLD) return 'fireworks';
  if (score >= CONFETTI_THRESHOLD) return 'confetti';
  return null;
}
