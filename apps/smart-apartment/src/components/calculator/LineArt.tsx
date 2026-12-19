/**
 * Original line drawing of a residential street (buildings with balconies, trees), drawn for this project.
 * Decorative only: aria-hidden, stroke uses currentColor so each band sets its own tone.
 */
type Block = { x: number; w: number; floors: number; cols: number };

const BLOCKS: Block[] = [
  { x: 40, w: 220, floors: 4, cols: 4 },
  { x: 300, w: 300, floors: 7, cols: 5 },
  { x: 640, w: 180, floors: 5, cols: 3 },
  { x: 860, w: 280, floors: 8, cols: 5 },
  { x: 1180, w: 220, floors: 5, cols: 4 },
];

const GROUND = 230;
const FLOOR_H = 26;

function Building({ x, w, floors, cols }: Block) {
  const top = GROUND - floors * FLOOR_H - 14;
  const cellW = (w - 24) / cols;
  const rows = Array.from({ length: floors }, (_, f) => GROUND - (f + 1) * FLOOR_H);
  return (
    <g>
      <rect x={x} y={top} width={w} height={GROUND - top} />
      <line x1={x - 6} y1={top} x2={x + w + 6} y2={top} />
      {rows.map((y, f) => (
        <g key={f}>
          {Array.from({ length: cols }, (_, c) => {
            const wx = x + 12 + c * cellW + 5;
            const ww = cellW - 10;
            return <rect key={c} x={wx} y={y + 5} width={ww} height={FLOOR_H - 11} rx={1.5} />;
          })}
          {/* Balcony rail on alternate floors */}
          {f % 2 === 1 && f < floors - 1 && (
            <g>
              <line x1={x + 8} y1={y + FLOOR_H - 4} x2={x + w * 0.55} y2={y + FLOOR_H - 4} />
              {Array.from({ length: 8 }, (_, i) => {
                const bx = x + 8 + (i * (w * 0.55 - 8)) / 7;
                return <line key={i} x1={bx} y1={y + FLOOR_H - 4} x2={bx} y2={y + FLOOR_H + 2} />;
              })}
            </g>
          )}
        </g>
      ))}
      {/* Entrance */}
      <path d={`M${x + w / 2 - 14} ${GROUND} v-20 h28 v20`} />
    </g>
  );
}

function Tree({ x, h }: { x: number; h: number }) {
  return (
    <g>
      <line x1={x} y1={GROUND} x2={x} y2={GROUND - h} />
      <circle cx={x} cy={GROUND - h - 14} r={16} />
      <circle cx={x - 12} cy={GROUND - h - 2} r={11} />
      <circle cx={x + 12} cy={GROUND - h - 2} r={11} />
    </g>
  );
}

export function LineArt({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 1440 240"
      preserveAspectRatio="xMidYMax slice"
      className={`lineart block w-full ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {BLOCKS.map((b) => (
        <Building key={b.x} {...b} />
      ))}
      <Tree x={280} h={40} />
      <Tree x={622} h={34} />
      <Tree x={842} h={46} />
      <Tree x={1160} h={38} />
      <Tree x={1420} h={44} />
      <line x1={0} y1={GROUND} x2={1440} y2={GROUND} />
    </svg>
  );
}
