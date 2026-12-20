import confetti from 'canvas-confetti';

// Couleurs du drapeau allemand + couleur d'accent du site
const COLORS = ['#1f1d1a', '#d0342c', '#e2af15', '#50aac5'];

// Respecte le réglage système "réduire les animations"
const BASE = { colors: COLORS, disableForReducedMotion: true, zIndex: 200 };

/** Confettis : deux salves depuis les coins bas de l'écran. */
export function launchConfetti() {
  confetti({ ...BASE, particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.9 } });
  confetti({ ...BASE, particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.9 } });
  const timer = setTimeout(() => {
    confetti({ ...BASE, particleCount: 120, spread: 100, startVelocity: 35, origin: { x: 0.5, y: 0.6 } });
  }, 350);
  return () => clearTimeout(timer);
}

/**
 * Feu d'artifice : pendant 5 secondes, des explosions circulaires
 * éclatent à des endroits aléatoires dans le haut de l'écran.
 * Renvoie une fonction qui arrête le spectacle (si on quitte la page).
 */
export function launchFireworks(duration = 5000) {
  const end = Date.now() + duration;
  const random = (min, max) => Math.random() * (max - min) + min;

  const interval = setInterval(() => {
    const timeLeft = end - Date.now();
    if (timeLeft <= 0) {
      clearInterval(interval);
      return;
    }
    const particleCount = Math.round(60 * (timeLeft / duration)) + 20;
    const burst = {
      ...BASE,
      particleCount,
      spread: 360, // explosion dans toutes les directions
      startVelocity: 30,
      ticks: 70,
      gravity: 0.9,
      scalar: 0.9,
    };
    confetti({ ...burst, origin: { x: random(0.1, 0.35), y: random(0.1, 0.4) } });
    confetti({ ...burst, origin: { x: random(0.65, 0.9), y: random(0.1, 0.4) } });
  }, 280);

  return () => {
    clearInterval(interval);
    confetti.reset();
  };
}
