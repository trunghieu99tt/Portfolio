import type { CSSProperties, ReactNode } from 'react';
import s from './figures.module.css';

const sv = (i: number, extra: Record<string, string | number> = {}) =>
  ({ '--i': i, ...extra }) as CSSProperties;

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 320 170"
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      {children}
    </svg>
  );
}

const rev3 = (b: number) => ((b & 1) << 2) | (b & 2) | (b >> 2);

export function SplitOrderedFigure() {
  const cx = (i: number) => 40 + i * (480 / 7);
  const idx = Array.from({ length: 8 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 560 220"
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      <line className={s.lineStroke} x1={cx(0)} x2={cx(7)} y1={180} y2={180} strokeWidth={1.5} />
      {idx.map((b) => {
        const x1 = cx(b);
        const x2 = cx(rev3(b));
        return (
          <path
            key={b}
            className={s.soCurve}
            style={sv(b)}
            pathLength={1}
            d={`M${x1} 56C${x1} 120 ${x2} 110 ${x2} 169`}
          />
        );
      })}
      {idx.map((b) => (
        <g key={b}>
          <rect
            className={s.cell}
            x={cx(b) - 22}
            y={20}
            width={44}
            height={36}
            rx={8}
          />
          <text x={cx(b)} y={44} textAnchor="middle" fontSize={16} fill="var(--fig-ink)">
            {b}
          </text>
          <circle className={s.soNode} cx={cx(b)} cy={180} r={11} />
        </g>
      ))}
    </svg>
  );
}

const EVEN = [0, 1, 1, 2, 2, 3, 3, 3, 4, 3, 3, 3, 3, 2, 2, 1];
const UNEVEN = [0, 0, 1, 3, 0, 2, 6, 1, 5, 0, 4, 6, 3, 3, 0, 2];
const px = (h: number) => (h ? h * 28 : 4);

export function RobinHoodFigure() {
  return (
    <svg
      viewBox="0 0 560 220"
      width="100%"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'block' }}
    >
      <line className={s.lineStroke} x1={16} x2={544} y1={200} y2={200} strokeWidth={1.5} />
      {UNEVEN.map((u, i) => (
        <rect key={i} className={s.rhGhost} x={26 + i * 32} y={200 - px(u)} width={20} height={px(u)} rx={Math.min(5, px(u) / 2)} />
      ))}
      {EVEN.map((e, i) => {
        const h = px(e);
        const r = Math.min(5, h / 2);
        const x = 26 + i * 32;
        const t = 200 - h;
        return (
          <path
            key={i}
            className={s.rhBar}
            style={sv(i, {
              '--b': px(UNEVEN[i]) / h,
              '--o0': UNEVEN[i] >= 3 ? 1 : 0.55,
            })}
            opacity={e >= 3 ? 1 : 0.55}
            d={`M${x} 200V${t + r}Q${x} ${t} ${x + r} ${t}H${x + 20 - r}Q${x + 20} ${t} ${x + 20} ${t + r}V200Z`}
          />
        );
      })}
    </svg>
  );
}

export function SegCacheFigure() {
  const ops = [1, 0.75, 0.5, 0.25];
  return (
    <Svg>
      {ops.map((o, r) => (
        <g key={r}>
          <rect
            className={s.seg}
            x={20}
            y={8 + r * 42}
            width={280}
            height={28}
            rx={14}
          />
          {Array.from({ length: 10 }, (_, c) => (
            <rect
              key={c}
              className={r === 3 ? s.scOld : undefined}
              style={sv(c, { '--o': o })}
              fill="var(--fig-accent)"
              opacity={o}
              x={35 + c * 26}
              y={14 + r * 42}
              width={16}
              height={16}
              rx={3}
            />
          ))}
        </g>
      ))}
    </Svg>
  );
}

const SKETCH = [
  [0.18, 0.42, 0.7, 0.12, 0.3, 0.55, 0.1, 0.38, 0.22, 0.6, 0.15, 0.48],
  [0.35, 0.12, 0.25, 0.62, 0.08, 0.4, 0.52, 0.2, 0.75, 0.3, 0.14, 0.26],
  [0.1, 0.5, 0.2, 0.34, 0.66, 0.8, 0.16, 0.44, 0.1, 0.28, 0.58, 0.22],
  [0.28, 0.16, 0.46, 0.09, 0.38, 0.24, 0.9, 0.7, 0.12, 0.5, 0.2, 0.32],
];
const HITS = [2, 9, 5, 7];

export function TinyLfuFigure() {
  return (
    <Svg>
      {SKETCH.map((row, r) =>
        row.map((o, c) => {
          const x = 18 + c * 24;
          const y = 24 + r * 34;
          const hit = HITS[r] === c;
          return (
            <g key={`${r}-${c}`}>
              <rect
                className={hit ? s.tlHit : undefined}
                style={hit ? sv(r) : undefined}
                fill="var(--fig-accent)"
                opacity={hit ? 0.75 : o}
                x={x}
                y={y}
                width={20}
                height={20}
                rx={4}
              />
              {hit && (
                <rect
                  className={s.tlRing}
                  style={sv(r)}
                  x={x - 4}
                  y={y - 4}
                  width={28}
                  height={28}
                  rx={7}
                />
              )}
            </g>
          );
        }),
      )}
    </Svg>
  );
}

const slotY = (i: number) => 13 + i * 30;

export function CuckooFigure() {
  const L = [0, 2, 3];
  const Rr = [1, 3];
  const arrow = (xa: number, ya: number, xb: number, yb: number) => {
    const d = Math.sign(xb - xa);
    return (
      <g>
        <path
          className={s.cuArrow}
          d={`M${xa} ${ya}C${xa + d * 45} ${ya} ${xb - d * 45} ${yb} ${xb} ${yb}`}
        />
        <path
          className={s.cuArrow}
          d={`M${xb - d * 6} ${yb - 4}L${xb} ${yb}L${xb - d * 6} ${yb + 4}`}
        />
      </g>
    );
  };
  return (
    <Svg>
      {[50, 230].map((x) =>
        [0, 1, 2, 3, 4].map((i) => (
          <rect key={`${x}-${i}`} className={s.cuSlot} x={x} y={slotY(i)} width={40} height={24} rx={6} />
        )),
      )}
      {arrow(94, slotY(2) + 12, 226, slotY(3) + 12)}
      {arrow(226, slotY(1) + 12, 94, slotY(3) + 12)}
      {L.map((i) => (
        <rect
          key={`l${i}`}
          className={i === 2 ? s.cuA : undefined}
          fill="var(--fig-accent)"
          x={54}
          y={slotY(i) + 4}
          width={32}
          height={16}
          rx={4}
        />
      ))}
      {Rr.map((i) => (
        <rect
          key={`r${i}`}
          className={i === 3 ? s.cuB : undefined}
          opacity={i === 3 ? 0.55 : 1}
          fill="var(--fig-accent)"
          x={234}
          y={slotY(i) + 4}
          width={32}
          height={16}
          rx={4}
        />
      ))}
    </Svg>
  );
}

export function PaxosFigure() {
  const P = { x: 44, y: 85 };
  const A = [30, 85, 140].map((y) => ({ x: 160, y }));
  const Ln = { x: 276, y: 85 };
  const dot = (
    key: string,
    from: { x: number; y: number },
    to: { x: number; y: number },
    delay: number,
  ) => (
    <circle
      key={key}
      className={s.pxDot}
      cx={from.x}
      cy={from.y}
      r={4}
      style={{
        '--dx': `${to.x - from.x}px`,
        '--dy': `${to.y - from.y}px`,
        '--dl': `${delay}s`,
      } as CSSProperties}
    />
  );
  return (
    <Svg>
      {A.map((a, i) => (
        <g key={i}>
          <line className={s.pxLine} x1={P.x} y1={P.y} x2={a.x} y2={a.y} />
          <line className={s.pxLine} x1={a.x} y1={a.y} x2={Ln.x} y2={Ln.y} />
        </g>
      ))}
      <circle className={s.pxEnd} cx={P.x} cy={P.y} r={17} />
      <circle className={s.pxEnd} cx={Ln.x} cy={Ln.y} r={17} />
      {A.map((a, i) => (
        <circle key={i} className={i < 2 ? s.pxOn : s.pxOff} cx={a.x} cy={a.y} r={17} />
      ))}
      {A.map((a, i) => dot(`in${i}`, P, a, 0))}
      {A.slice(0, 2).map((a, i) => dot(`out${i}`, a, Ln, 0.9))}
    </Svg>
  );
}
