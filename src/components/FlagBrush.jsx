/**
 * Trois traits de pinceau (noir, rouge, or) qui passent en diagonale
 * derrière une carte, du coin bas-gauche vers le coin haut-droit.
 * Les bords ne sont pas parallèles : l'épaisseur varie le long du trait.
 */

const STEPS = 40;

// Départ : bord gauche, à hauteur du bas de la carte ; arrivée : coin haut-droit.
const START = { x: -4, y: 84 };
const END = { x: 96, y: 5 };

/** Construit le contour d'un trait irrégulier dans un repère 0..100. */
function brushPath(offset, width, seed) {
  const dx = END.x - START.x;
  const dy = END.y - START.y;
  const len = Math.hypot(dx, dy);
  const nx = dy / len; // direction perpendiculaire au trait (vers le haut-gauche)
  const ny = -dx / len;
  const upper = [];
  const lower = [];

  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    // point sur la diagonale, légèrement courbé et décalé de la bande voisine
    const bow = 3 * Math.sin(Math.PI * t) + 1.2 * Math.sin(t * 9 + seed);
    const cx = START.x + t * dx + nx * (offset + bow);
    const cy = START.y + t * dy + ny * (offset + bow);
    // épaisseur : effilée aux extrémités, irrégulière au milieu
    const taper = Math.pow(Math.sin(Math.PI * t), 0.35);
    const wobble = 1 + 0.28 * Math.sin(t * 7 + seed) + 0.14 * Math.sin(t * 19 + seed * 3);
    const half = (width * taper * wobble) / 2;
    upper.push(`${(cx + nx * half).toFixed(2)} ${(cy + ny * half).toFixed(2)}`);
    lower.push(`${(cx - nx * half).toFixed(2)} ${(cy - ny * half).toFixed(2)}`);
  }

  return `M ${upper.join(' L ')} L ${lower.reverse().join(' L ')} Z`;
}

const STROKES = [
  // ordre du drapeau : noir en haut, rouge au milieu, or en bas
  { color: 'var(--das)', d: brushPath(9, 7, 1.3) },
  { color: 'var(--der)', d: brushPath(0, 6.5, 4.1) },
  { color: 'var(--die)', d: brushPath(-9, 7.5, 2.2) },
];

export default function FlagBrush() {
  return (
    <svg className="flag-brush" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        {/* bords "peinture" : léger tremblement aléatoire du contour */}
        <filter id="brush-rough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
        </filter>
      </defs>
      <g filter="url(#brush-rough)">
        {STROKES.map((s) => (
          <path key={s.color} d={s.d} fill={s.color} />
        ))}
      </g>
    </svg>
  );
}