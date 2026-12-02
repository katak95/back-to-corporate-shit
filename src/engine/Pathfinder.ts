import type { Point } from '../types';

export function pointInPolygon(p: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/**
 * Recherche de chemin A* sur une grille dérivée du polygone praticable.
 * Volontairement simple : pas de physique, juste des déplacements crédibles
 * qui contournent les obstacles.
 */
export class Pathfinder {
  readonly cols: number;
  readonly rows: number;
  private grid: Uint8Array;

  constructor(
    private readonly walkable: Point[],
    private readonly obstacles: Point[][] = [],
    readonly cell = 20,
    width = 1920,
    height = 1080,
  ) {
    this.cols = Math.ceil(width / cell);
    this.rows = Math.ceil(height / cell);
    this.grid = new Uint8Array(this.cols * this.rows);
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const p = { x: c * cell + cell / 2, y: r * cell + cell / 2 };
        this.grid[r * this.cols + c] = this.isWalkable(p) ? 1 : 0;
      }
    }
  }

  isWalkable(p: Point): boolean {
    if (!pointInPolygon(p, this.walkable)) return false;
    return !this.obstacles.some((o) => pointInPolygon(p, o));
  }

  private cellOf(p: Point): [number, number] {
    return [
      Math.max(0, Math.min(this.cols - 1, Math.floor(p.x / this.cell))),
      Math.max(0, Math.min(this.rows - 1, Math.floor(p.y / this.cell))),
    ];
  }

  private open(c: number, r: number): boolean {
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows && this.grid[r * this.cols + c] === 1;
  }

  /** Point praticable le plus proche (recherche en spirale sur la grille). */
  nearestWalkable(p: Point): Point {
    if (this.isWalkable(p)) return { ...p };
    const [c0, r0] = this.cellOf(p);
    let best: Point | undefined;
    let bestD = Infinity;
    for (let rad = 1; rad < Math.max(this.cols, this.rows); rad++) {
      for (let dr = -rad; dr <= rad; dr++) {
        for (let dc = -rad; dc <= rad; dc++) {
          if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
          const c = c0 + dc;
          const r = r0 + dr;
          if (!this.open(c, r)) continue;
          const q = { x: c * this.cell + this.cell / 2, y: r * this.cell + this.cell / 2 };
          const d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
          if (d < bestD) {
            bestD = d;
            best = q;
          }
        }
      }
      if (best) return best;
    }
    return { ...p };
  }

  /** Ligne de vue praticable entre deux points (échantillonnage). */
  clearLine(a: Point, b: Point): boolean {
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(2, Math.ceil(dist / (this.cell / 2)));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (!this.isWalkable({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) return false;
    }
    return true;
  }

  findPath(from: Point, to: Point): Point[] {
    const start = this.nearestWalkable(from);
    const goal = this.nearestWalkable(to);
    if (this.clearLine(start, goal)) return [goal];
    const [sc, sr] = this.cellOf(start);
    const [gc, gr] = this.cellOf(goal);
    const N = this.cols * this.rows;
    const g = new Float32Array(N).fill(Infinity);
    const came = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const open: number[] = [];
    const f = new Float32Array(N).fill(Infinity);
    const si = sr * this.cols + sc;
    const gi = gr * this.cols + gc;
    g[si] = 0;
    f[si] = Math.hypot(gc - sc, gr - sr);
    open.push(si);
    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2],
    ] as const;
    let found = false;
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (f[open[i]!]! < f[open[bi]!]!) bi = i;
      const cur = open.splice(bi, 1)[0]!;
      if (cur === gi) {
        found = true;
        break;
      }
      closed[cur] = 1;
      const cc = cur % this.cols;
      const cr = Math.floor(cur / this.cols);
      for (const [dc, dr, cost] of dirs) {
        const nc = cc + dc;
        const nr = cr + dr;
        if (!this.open(nc, nr)) continue;
        if (dc && dr && (!this.open(cc + dc, cr) || !this.open(cc, cr + dr))) continue;
        const ni = nr * this.cols + nc;
        if (closed[ni]) continue;
        const ng = g[cur]! + cost;
        if (ng < g[ni]!) {
          g[ni] = ng;
          came[ni] = cur;
          f[ni] = ng + Math.hypot(gc - nc, gr - nr);
          if (!open.includes(ni)) open.push(ni);
        }
      }
    }
    if (!found) return [goal];
    const cells: Point[] = [];
    for (let i = gi; i !== -1 && i !== si; i = came[i]!) {
      cells.push({ x: (i % this.cols) * this.cell + this.cell / 2, y: Math.floor(i / this.cols) * this.cell + this.cell / 2 });
    }
    cells.reverse();
    cells[cells.length - 1] = goal;
    // Lissage « string pulling »
    const out: Point[] = [];
    let anchor = start;
    let i = 0;
    while (i < cells.length) {
      let j = cells.length - 1;
      while (j > i && !this.clearLine(anchor, cells[j]!)) j--;
      out.push(cells[j]!);
      anchor = cells[j]!;
      i = j + 1;
    }
    return out;
  }
}
