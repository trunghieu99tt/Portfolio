type R = () => number;
type Add = (x: number, y: number, z: number, w: number) => void;

export const ringPitch = 24 * Math.PI / 180;
export const ringRoll = 12 * Math.PI / 180;

function rng(seed: number): R {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r: R) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r());
const tau = Math.PI * 2;

function build(n: number, seed: number, fn: (r: R, add: Add, n: number) => void) {
  const o = new Float32Array(n * 4);
  const r = rng(seed);
  let k = 0;
  fn(r, (x, y, z, w) => {
    if (k < n) o.set([x, y, z, Math.min(1, Math.max(0, w))], 4 * k++);
  }, n);
  const have = Math.max(k, 1);
  for (; k < n; k++) {
    const s = ((r() * have) | 0) * 4;
    for (let j = 0; j < 3; j++) o[4 * k + j] = o[s + j] + (r() - 0.5) * 0.01;
    o[4 * k + 3] = o[s + 3];
  }
  return o;
}

function quad(add: Add, r: R, a: number[], c: number[], b: number[], count: number, w: number, jit = 0.006) {
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, u = 1 - t;
    add(
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0] + gauss(r) * jit,
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1] + gauss(r) * jit,
      u * u * a[2] + 2 * u * t * c[2] + t * t * b[2] + gauss(r) * jit,
      w,
    );
  }
}

export function makeHashRing(n: number) {
  return build(n, 11, (r, add) => {
    const R0 = 1.25;
    const ang = [0, 0.55, 1.2, 1.85, 2.65, 3.35, 4.15, 4.85, 5.6];
    const nd = ang.map((a) => [R0 * Math.cos(a), 0, R0 * Math.sin(a)]);
    for (let i = 0, c = Math.floor(n * 0.68); i < c; i++) {
      let off: number;
      do {
        off = r() < 0.12 ? (r() < 0.5 ? -1 : 1) * (0.09 + r() * r() * 0.26) : gauss(r) * 0.09;
      } while (Math.abs(off - 0.14) < 0.014 || Math.abs(off + 0.17) < 0.014);
      const th = r() * tau;
      add((R0 + off) * Math.cos(th), gauss(r) * 0.035, (R0 + off) * Math.sin(th), 0.3 + 0.45 * r() * (Math.abs(off) < 0.15 ? 1 : 0.5));
    }
    const per = Math.floor((n * 0.14) / 9);
    nd.forEach((p) => {
      for (let i = 0; i < per; i++) {
        const g = [gauss(r), gauss(r), gauss(r)];
        const l = Math.hypot(...g) || 1;
        const rr = Math.min(0.09, 0.05 * Math.abs(gauss(r)) + 0.015);
        add(p[0] + (g[0] / l) * rr, p[1] + (g[1] / l) * rr, p[2] + (g[2] / l) * rr, 0.85 + 0.15 * r());
      }
    });
    const cp = Math.floor((n * 0.18) / 9);
    for (let i = 0; i < 9; i++) {
      const a = nd[i], b = nd[(i + 3) % 9];
      quad(add, r, a, [(a[0] + b[0]) * 0.5, 0.75, (a[2] + b[2]) * 0.5], b, cp, 0.55);
    }
  });
}
