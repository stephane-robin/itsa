/** Icônes météo dessinées en SVG : soleil, éclaircies, nuage, pluie faible, pluie forte, neige. */

const SUN = '#f2b01e';
const CLOUD = '#cfd6dc';
const CLOUD_EDGE = '#8a959e';
const RAIN = '#3a8fd8';

function Sun({ cx = 24, cy = 24, r = 9 }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return (
      <line
        key={i}
        x1={cx + Math.cos(a) * (r + 4)} y1={cy + Math.sin(a) * (r + 4)}
        x2={cx + Math.cos(a) * (r + 9)} y2={cy + Math.sin(a) * (r + 9)}
        stroke={SUN} strokeWidth="3" strokeLinecap="round"
      />
    );
  });
  return (
    <g>
      {rays}
      <circle cx={cx} cy={cy} r={r} fill={SUN} />
    </g>
  );
}

function Cloud({ dx = 0, dy = 0 }) {
  return (
    <path
      transform={`translate(${dx} ${dy})`}
      d="M14 36h22a8 8 0 0 0 0-16 11 11 0 0 0-21-2 8 8 0 0 0-1 18z"
      fill={CLOUD} stroke={CLOUD_EDGE} strokeWidth="1.5" strokeLinejoin="round"
    />
  );
}

function Drops({ heavy }) {
  const xs = heavy ? [15, 21, 27, 33] : [19, 29];
  return xs.map((x, i) => (
    <line
      key={x}
      x1={x} y1={heavy ? 36 : 37} x2={x - 3} y2={heavy ? 45 : 43}
      stroke={RAIN} strokeWidth={heavy ? 3 : 2.5} strokeLinecap="round"
      transform={`translate(0 ${heavy && i % 2 ? 2 : 0})`}
    />
  ));
}

function Flakes() {
  return [15, 24, 33].map((x, i) => (
    <text key={x} x={x} y={i % 2 ? 46 : 43} fontSize="9" textAnchor="middle" fill={RAIN}>✱</text>
  ));
}

export default function WeatherIcon({ kind, size = 48 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {kind === 'sun' && <Sun />}
      {kind === 'sun-cloud' && (
        <>
          <Sun cx={17} cy={16} r={7} />
          <Cloud dx={2} dy={7} />
        </>
      )}
      {kind === 'cloud' && <Cloud dy={-2} />}
      {kind === 'light-rain' && (
        <>
          <Cloud dy={-6} />
          <Drops heavy={false} />
        </>
      )}
      {kind === 'heavy-rain' && (
        <>
          <Cloud dy={-6} />
          <Drops heavy />
        </>
      )}
      {kind === 'snow' && (
        <>
          <Cloud dy={-6} />
          <Flakes />
        </>
      )}
    </svg>
  );
}
