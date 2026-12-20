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
 * Feu d'artifice dessiné sur un canvas plein écran :
 * des fusées montent depuis le bas de l'écran, puis éclatent en gerbes
 * circulaires de traits lumineux qui ralentissent et retombent en s'éteignant.
 * Renvoie une fonction qui arrête le spectacle (si on quitte la page).
 */
export function launchFireworks(duration = 4500) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {};

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100%', height: '100%',
    pointerEvents: 'none', zIndex: '200',
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  let W = 0;
  let H = 0;
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const random = (min, max) => Math.random() * (max - min) + min;
  const rockets = [];
  const sparks = [];
  const end = performance.now() + duration;
  let nextLaunch = 0;
  let frame = 0;

  function launch() {
    const x = random(W * 0.15, W * 0.85);
    rockets.push({ x, y: H, px: x, py: H, vy: -random(9, 12), targetY: random(H * 0.12, H * 0.42) });
  }

  function explode(x, y) {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const count = 70;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = random(2.5, 5.5);
      sparks.push({ x, y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, alpha: 1, color });
    }
  }

  function tick(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';

    if (now < end && now >= nextLaunch) {
      launch();
      nextLaunch = now + random(250, 450);
    }

    // fusées : un trait clair qui monte
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.px = r.x; r.py = r.y;
      r.y += r.vy;
      r.vy *= 0.985;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#b8b2a7';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r.x, r.y + 14); ctx.lineTo(r.x, r.y); ctx.stroke();
      if (r.y <= r.targetY || r.vy > -2) {
        explode(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    // étincelles : des traits qui partent en cercle, ralentissent et s'éteignent
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.px = s.x; s.py = s.y;
      s.vx *= 0.97; s.vy = s.vy * 0.97 + 0.06; // frottement + légère gravité
      s.x += s.vx; s.y += s.vy;
      s.alpha -= 0.012;
      if (s.alpha <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(s.px - s.vx * 2, s.py - s.vy * 2); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (now < end || rockets.length || sparks.length) frame = requestAnimationFrame(tick);
    else stop();
  }

  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    canvas.remove();
  }

  frame = requestAnimationFrame(tick);
  return stop;
}
