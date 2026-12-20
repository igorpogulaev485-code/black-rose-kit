import type { CSSProperties } from 'react';
import { assetUrl } from '../lib/assetUrl';

/** Pixel-locked atlas coordinates. Cell size matches soldier skeleton. */
export const CELL_W = 640;
export const CELL_H = 960;

export const ATLAS = {
  bases: assetUrl('atlases/atlas_bases_v2.webp'),
  gear: assetUrl('atlases/atlas_gear_v2.webp'),
  pouches: assetUrl('atlases/atlas_pouches_v2.webp'),
} as const;

/** Bases: 2 cols (front/back) × 3 rows (partizan / combat shirt / combat jacket) */
export const BASE_ROWS = {
  partizan: 0,
  combat_shirt: 1,
  combat_jacket: 2,
} as const;

export const SIDE_COL = {
  front: 0,
  back: 1,
} as const;

/**
 * Gear atlas: 4 cols × 4 rows of 640×960
 * r0: panama F/B, cap F/B
 * r1: helmet F/B, bare plate F/B
 * r2: bare belt F/B, SMERSH F/B
 * r3: gaiters F/B
 */
export const GEAR_CELLS = {
  panama: { front: { col: 0, row: 0 }, back: { col: 1, row: 0 } },
  cap: { front: { col: 2, row: 0 }, back: { col: 3, row: 0 } },
  helmet: { front: { col: 0, row: 1 }, back: { col: 1, row: 1 } },
  plate: { front: { col: 2, row: 1 }, back: { col: 3, row: 1 } },
  belt: { front: { col: 0, row: 2 }, back: { col: 1, row: 2 } },
  smersh: { front: { col: 2, row: 2 }, back: { col: 3, row: 2 } },
  gaiters: { front: { col: 0, row: 3 }, back: { col: 1, row: 3 } },
} as const;

/** Pouch atlas: 4×7 grid of 192×192 cells */
export const POUCH_CELL = 192;
export const POUCH_COLS = 4;

export function cellBg(
  atlasUrl: string,
  col: number,
  row: number,
  cellW = CELL_W,
  cellH = CELL_H,
): CSSProperties {
  const cols = atlasUrl.includes('pouches')
    ? POUCH_COLS
    : atlasUrl.includes('bases')
      ? 2
      : 4;
  return {
    backgroundImage: `url(${atlasUrl})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${cellW * cols}px auto`,
    backgroundPosition: `-${col * cellW}px -${row * cellH}px`,
  };
}

const POUCH_ROWS = 7;

/**
 * Show one pouch atlas cell inside an element.
 * background-size makes one cell == element box; %-position picks the cell.
 */
export function pouchBg(
  atlasUrl: string,
  col: number,
  row: number,
): CSSProperties {
  const x =
    POUCH_COLS <= 1 ? 0 : (col / (POUCH_COLS - 1)) * 100;
  const y = POUCH_ROWS <= 1 ? 0 : (row / (POUCH_ROWS - 1)) * 100;
  return {
    backgroundImage: `url(${atlasUrl})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${POUCH_COLS * 100}% ${POUCH_ROWS * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}
