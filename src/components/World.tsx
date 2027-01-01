import type { Child } from '../types';

type Theme = Child['avatarTheme'];

function Tree({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-6" y="0" width="12" height="34" rx="4" fill="#6b4a35" />
      <circle cy="-18" r="30" fill={fill} />
      <circle cx="-18" r="20" fill={fill} />
      <circle cx="18" r="20" fill={fill} />
    </g>
  );
}

function Mushroom({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-5" width="10" height="15" rx="4" fill="#f6e9d8" />
      <path d="M-17 3Q0-26 17 3Z" fill="#ff9ec7" />
      <circle cx="-5" cy="-5" r="3" fill="#fff" />
      <circle cx="6" cy="-3" r="2.4" fill="#fff" />
    </g>
  );
}

function Fish({ x, y, fill, flip }: { x: number; y: number; fill: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse rx="17" ry="10" fill={fill} />
      <path d="M14 0l14-10v20Z" fill={fill} />
      <circle cx="-8" cy="-2" r="2.2" fill="#0e4257" />
    </g>
  );
}

function Weed({ x, y, h, stroke }: { x: number; y: number; h: number; stroke: string }) {
  return <path d={`M${x} ${y}q-14 ${-h / 4} 0 ${-h / 2}t0 ${-h / 2}`} stroke={stroke} strokeWidth="11" strokeLinecap="round" fill="none" />;
}

const CROWD = ['#d9f05a', '#8fa3c8', '#f4c14f', '#5d719b', '#8fa3c8', '#e8eefc'];

// The scenery at the top of the screen, drawn 390 wide and scaled to fit.
export function WorldScene({ theme }: { theme: Theme }) {
  return (
    <svg className="world-scene" viewBox="0 0 390 420" aria-hidden="true">
      {theme === 'mia' && (
        <>
          <circle cx="74" cy="190" r="34" fill="#fff1b8" />
          <path d="M0 210Q100 130 210 190T390 160V400H0Z" fill="#5fae7c" />
          <path d="M0 270Q130 200 250 250T390 230V400H0Z" fill="#3f8661" />
          <path d="M0 330Q160 280 390 320V420H0Z" fill="#2f6b4f" />
          <Tree x={28} y={232} fill="#2f6b4f" />
          <Tree x={362} y={206} s={1.15} fill="#37795a" />
        </>
      )}
      {theme === 'sam' && (
        <>
          <linearGradient id="sea-ray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <path d="M60 0L10 420H110L120 0ZM200 0L190 420H296L250 0ZM330 0L340 420H390V0Z" fill="url(#sea-ray)" />
          <Fish x={66} y={196} fill="#ffb45c" />
          <Fish x={34} y={268} fill="#ff8fa3" flip />
        </>
      )}
      {theme === 'alex' && (
        <>
          <path d="M0 205H390V290H0Z" fill="#26344f" />
          {Array.from({ length: 150 }, (_, i) => {
            const row = Math.floor(i / 30);
            return <circle key={i} cx={(i % 30) * 13 + 6} cy={216 + row * 14} r="4" fill={CROWD[(i * 7 + row * 3) % 6]} opacity=".7" />;
          })}
          {[40, 350].map((x) => (
            <g key={x}>
              <path d={`M${x} 190V290`} stroke="#5d719b" strokeWidth="6" />
              <rect x={x - 30} y="166" width="60" height="30" rx="5" fill="#5d719b" />
              {[0, 1, 2, 3].map((j) => (
                <circle key={j} cx={x - 21 + j * 14} cy="181" r="5.5" fill="#fff6cf" />
              ))}
            </g>
          ))}
          <path d="M0 290H390V420H0Z" fill="#1e5a34" />
        </>
      )}
    </svg>
  );
}

// Scenery that repeats down both edges, however long the page is.
function WorldSide({ theme, side }: { theme: Theme; side: 'left' | 'right' }) {
  if (theme === 'alex') return null;
  const id = `world-${theme}-${side}`;
  const left = side === 'left';
  return (
    <svg className={`world-side ${side}`} aria-hidden="true">
      <pattern id={id} width="70" height="520" patternUnits="userSpaceOnUse">
        {theme === 'mia' &&
          (left ? (
            <>
              <Mushroom x={26} y={90} />
              <Tree x={10} y={330} fill="#25583f" />
            </>
          ) : (
            <>
              <Tree x={60} y={80} fill="#25583f" />
              <Mushroom x={44} y={350} />
            </>
          ))}
        {theme === 'sam' &&
          (left ? (
            <>
              <Weed x={14} y={200} h={130} stroke="#1f8a7a" />
              <Weed x={36} y={200} h={84} stroke="#2fa58c" />
              <Fish x={34} y={400} fill="#ff8fa3" />
              <circle cx="20" cy="300" r="7" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
            </>
          ) : (
            <>
              <circle cx="50" cy="60" r="9" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
              <Fish x={36} y={150} fill="#ffb45c" flip />
              <Weed x={56} y={450} h={130} stroke="#1f8a7a" />
              <Weed x={34} y={450} h={84} stroke="#2fa58c" />
            </>
          ))}
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// Each child's own place: a forest, the sea, or a stadium at night.
export function World({ theme }: { theme: Theme }) {
  return (
    <div className="world" aria-hidden="true">
      <WorldScene theme={theme} />
      <WorldSide theme={theme} side="left" />
      <WorldSide theme={theme} side="right" />
    </div>
  );
}
