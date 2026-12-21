/** Petit diamant (symbole des gems). */
export function DiamondIcon({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="gem-icon">
      <path d="M6 3h12l4 6-10 12L2 9z" fill="var(--accent)" />
      <path d="M2 9h20M9 3 7.5 9 12 21 16.5 9 15 3" fill="none" stroke="#fff" strokeWidth="1" strokeOpacity="0.7" strokeLinejoin="round" />
    </svg>
  );
}

/** Pièce de monnaie à la couleur du niveau (bronze, argent, or, diamant). */
export function Coin({ level, size = 16 }) {
  const id = `coin-${level.id}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Niveau ${level.label}`} className="coin">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={level.light} />
          <stop offset="100%" stopColor={level.color} />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill={`url(#${id})`} stroke={level.color} strokeWidth="3" />
      <circle cx="50" cy="50" r="36" fill="none" stroke={level.light} strokeWidth="3" strokeDasharray="4 4" />
      <path
        d="M50 24l7.6 15.4 17 2.5-12.3 12 2.9 16.9L50 62.8l-15.2 8 2.9-16.9-12.3-12 17-2.5z"
        fill={level.light}
        stroke={level.color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
