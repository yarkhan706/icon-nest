import { MAX_SIZE, MIN_SIZE, Nest, PresetId } from './types';

export const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'grid', label: 'Grid' },
  { id: 'circle', label: 'Circle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'heart', label: 'Heart' },
  { id: 'cross', label: 'Cross' },
  { id: 'frame', label: 'Frame' },
  { id: 'checker', label: 'Checker' },
];

/** Which spots of a rows x cols grid are filled for a preset shape. */
export function maskFor(preset: PresetId, rows: number, cols: number): boolean[] {
  const cr = (rows - 1) / 2;
  const cc = (cols - 1) / 2;
  const out: boolean[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const dr = r - cr;
      const dc = c - cc;
      // -1..1 distance from the centre along each axis
      const nr = cr === 0 ? 0 : dr / cr;
      const nc = cc === 0 ? 0 : dc / cc;
      let on = true;
      switch (preset) {
        case 'circle':
          on = nr * nr + nc * nc <= 1.15;
          break;
        case 'diamond':
          on = Math.abs(dr / (rows / 2)) + Math.abs(dc / (cols / 2)) <= 1.0001;
          break;
        case 'triangle':
          on = rows === 1 || Math.abs(dc) <= (r / (rows - 1)) * cc + 0.01;
          break;
        case 'heart': {
          // two round lobes on top, a point at the bottom (up is positive y)
          const x = Math.abs(nc);
          const y = -nr;
          const lobe = (x - 0.5) * (x - 0.5) + (y - 0.35) * (y - 0.35) <= 0.62 * 0.62;
          const body = y <= 0.35 && x <= (y + 1) / 1.3;
          on = lobe || body;
          break;
        }
        case 'cross':
          on = Math.abs(dr) <= 0.5 || Math.abs(dc) <= 0.5;
          break;
        case 'frame':
          on = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
          break;
        case 'checker':
          on = (r + c) % 2 === 0;
          break;
        default:
          on = true;
      }
      out.push(on);
    }
  }
  // tiny grids can end up empty for round shapes; fall back to filling them
  return out.some(Boolean) ? out : out.map(() => true);
}

const clampSize = (n: number) => Math.max(MIN_SIZE, Math.min(MAX_SIZE, n));

/** Changes the grid size, keeping icons where they are and re-applying the shape preset. */
export function resizeNest(nest: Nest, rows: number, cols: number): Nest {
  rows = clampSize(rows);
  cols = clampSize(cols);
  const apps: (string | null)[] = [];
  const mask: boolean[] = [];
  const presetMask = nest.preset === 'custom' ? null : maskFor(nest.preset, rows, cols);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const inOld = r < nest.rows && c < nest.cols;
      const oldIndex = r * nest.cols + c;
      apps.push(inOld ? nest.apps[oldIndex] ?? null : null);
      mask.push(presetMask ? presetMask[r * cols + c] : inOld ? nest.mask[oldIndex] : true);
    }
  }
  return { ...nest, rows, cols, apps, mask };
}

export function applyPreset(nest: Nest, preset: PresetId): Nest {
  return { ...nest, preset, mask: maskFor(preset, nest.rows, nest.cols) };
}

/**
 * How big a nest is drawn inside a width x height box. Mirrors the maths in the
 * Android widget (NestRenderer.kt) so the preview matches the real thing.
 */
export function layoutMetrics(nest: Pick<Nest, 'container' | 'rows' | 'cols'>, width: number, height: number) {
  const { rows, cols, container } = nest;
  let cell: number;
  let outerW: number;
  let outerH: number;
  if (container === 'circle') {
    const pad = 0.12;
    const diag = Math.hypot(cols, rows);
    cell = Math.min(width, height) / (diag + 2 * pad);
    outerW = (diag + 2 * pad) * cell;
    outerH = outerW;
  } else {
    const pad = container === 'none' ? 0 : container === 'square' ? 0.12 : 0.2;
    cell = Math.min(width / (cols + 2 * pad), height / (rows + 2 * pad));
    outerW = (cols + 2 * pad) * cell;
    outerH = (rows + 2 * pad) * cell;
  }
  return { cell, outerW, outerH, gridW: cols * cell, gridH: rows * cell };
}
