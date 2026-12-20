import type { CarrierKind, CellPlacement } from '../types';
import { carrierHasBelt, carrierHasPlate, carrierIsSmersh } from './molleZones';

export type MolleSystemId = 'plate' | 'belt' | 'smersh';

export type PanelZoneTag =
  | 'plate_front'
  | 'plate_back'
  | 'plate_cummerbund'
  | 'belt'
  | 'smersh_free'
  | 'smersh_strap'
  | 'smersh_factory';

export interface MollePanelDef {
  id: string;
  system: MolleSystemId;
  label: string;
  subtitle: string;
  /** Contiguous MOLLE columns (ячейки) */
  cols: number;
  /** PALS strap rows (стропы) */
  rows: number;
  zone: PanelZoneTag;
  side?: 'front' | 'back';
  /** Anatomical range label for belt cells */
  cellLabels?: string[];
  /** Factory-fixed block (SMERSH stock pouches) — not removable */
  factoryLocked?: boolean;
  factoryLabel?: string;
}

export type { CellPlacement };

export const MOLLE_PANELS: MollePanelDef[] = [
  // —— Плитник ССО ——
  {
    id: 'plate_chest_top',
    system: 'plate',
    label: 'Верхняя грудная панель',
    subtitle: '6 яч. × 2 стропы',
    cols: 6,
    rows: 2,
    zone: 'plate_front',
    side: 'front',
  },
  {
    id: 'plate_chest_main',
    system: 'plate',
    label: 'Основная передняя панель',
    subtitle: '6 яч. × 3 стропы',
    cols: 6,
    rows: 3,
    zone: 'plate_front',
    side: 'front',
  },
  {
    id: 'plate_cumb_l',
    system: 'plate',
    label: 'Левый камербанд',
    subtitle: '6 яч. × 3 стропы',
    cols: 6,
    rows: 3,
    zone: 'plate_cummerbund',
    side: 'front',
  },
  {
    id: 'plate_cumb_r',
    system: 'plate',
    label: 'Правый камербанд',
    subtitle: '6 яч. × 3 стропы',
    cols: 6,
    rows: 3,
    zone: 'plate_cummerbund',
    side: 'front',
  },
  {
    id: 'plate_back',
    system: 'plate',
    label: 'Спинная панель',
    subtitle: '6 яч. × 6 строп',
    cols: 6,
    rows: 6,
    zone: 'plate_back',
    side: 'back',
  },

  // —— Пояс Воин —— 18 cells × 2 straps
  {
    id: 'belt_full',
    system: 'belt',
    label: 'Пояс «Воин» MOLLE',
    subtitle: '18 яч. × 2 стропы',
    cols: 18,
    rows: 2,
    zone: 'belt',
    cellLabels: [
      ...Array.from({ length: 6 }, (_, i) => `Л${i + 1}`),
      ...Array.from({ length: 6 }, (_, i) => `С${i + 7}`),
      ...Array.from({ length: 6 }, (_, i) => `П${i + 13}`),
    ],
  },

  // —— СМЕРШ АК ——
  {
    id: 'smersh_left',
    system: 'smersh',
    label: 'Левый блок',
    subtitle: '6 яч. · штатные 2×АК + гранаты',
    cols: 6,
    rows: 3,
    zone: 'smersh_factory',
    factoryLocked: true,
    factoryLabel: '2×4 АК + гранаты',
  },
  {
    id: 'smersh_right',
    system: 'smersh',
    label: 'Правый блок',
    subtitle: '6 яч. · штатные 2×АК + гранаты',
    cols: 6,
    rows: 3,
    zone: 'smersh_factory',
    factoryLocked: true,
    factoryLabel: '2×4 АК + гранаты',
  },
  {
    id: 'smersh_back',
    system: 'smersh',
    label: 'Спина · сухарная сумка',
    subtitle: '6 яч. · СМЕРШ buttpack',
    cols: 6,
    rows: 3,
    zone: 'smersh_factory',
    factoryLocked: true,
    factoryLabel: 'Сухарная сумка СМЕРШ',
  },
  {
    id: 'smersh_free_l',
    system: 'smersh',
    label: 'Свободная секция · лево',
    subtitle: '3 яч. · сброс / аптечка / утил.',
    cols: 3,
    rows: 2,
    zone: 'smersh_free',
  },
  {
    id: 'smersh_free_r',
    system: 'smersh',
    label: 'Свободная секция · право',
    subtitle: '3 яч. · сброс / аптечка / утил.',
    cols: 3,
    rows: 2,
    zone: 'smersh_free',
  },
  {
    id: 'smersh_strap_l',
    system: 'smersh',
    label: 'Лямка · лево',
    subtitle: '2 яч. · рация / ИПП / турникет',
    cols: 2,
    rows: 2,
    zone: 'smersh_strap',
  },
  {
    id: 'smersh_strap_r',
    system: 'smersh',
    label: 'Лямка · право',
    subtitle: '2 яч. · рация / ИПП / турникет',
    cols: 2,
    rows: 2,
    zone: 'smersh_strap',
  },
];

export const SYSTEM_META: Record<
  MolleSystemId,
  { title: string; short: string }
> = {
  plate: { title: 'Плитник ССО (Панцирь / Легат)', short: 'Плитник' },
  belt: { title: 'Пояс «Воин» ССО', short: 'Пояс Воин' },
  smersh: { title: 'РПС СМЕРШ АК ССО', short: 'СМЕРШ АК' },
};

export function panelsForSystem(system: MolleSystemId): MollePanelDef[] {
  return MOLLE_PANELS.filter((p) => p.system === system);
}

export function getPanel(id: string): MollePanelDef | undefined {
  return MOLLE_PANELS.find((p) => p.id === id);
}

/** Which systems are available for the current carrier kit. */
export function availableSystems(carrier: CarrierKind): MolleSystemId[] {
  if (carrierIsSmersh(carrier)) return ['smersh'];
  const out: MolleSystemId[] = [];
  if (carrierHasPlate(carrier)) out.push('plate');
  if (carrierHasBelt(carrier)) out.push('belt');
  return out;
}

export function factorySmershPlacements(): CellPlacement[] {
  return [
    {
      id: 'factory-smersh-l',
      panelId: 'smersh_left',
      startCol: 0,
      slug: 'smersh-ak',
      molleCols: 6,
      molleRows: 3,
      locked: true,
    },
    {
      id: 'factory-smersh-r',
      panelId: 'smersh_right',
      startCol: 0,
      slug: 'smersh-ak',
      molleCols: 6,
      molleRows: 3,
      locked: true,
    },
    {
      id: 'factory-smersh-back',
      panelId: 'smersh_back',
      startCol: 0,
      slug: 'smersh-ak',
      molleCols: 6,
      molleRows: 3,
      locked: true,
    },
  ];
}

/** Occupancy map: true = occupied for each column */
export function panelOccupancy(
  panel: MollePanelDef,
  placements: CellPlacement[],
): boolean[] {
  const occ = Array.from({ length: panel.cols }, () => false);
  for (const p of placements) {
    if (p.panelId !== panel.id) continue;
    for (let c = p.startCol; c < p.startCol + p.molleCols && c < panel.cols; c++) {
      occ[c] = true;
    }
  }
  return occ;
}

export function freeRuns(occ: boolean[]): { start: number; length: number }[] {
  const runs: { start: number; length: number }[] = [];
  let i = 0;
  while (i < occ.length) {
    if (occ[i]) {
      i++;
      continue;
    }
    const start = i;
    while (i < occ.length && !occ[i]) i++;
    runs.push({ start, length: i - start });
  }
  return runs;
}

export function canPlace(
  panel: MollePanelDef,
  placements: CellPlacement[],
  startCol: number,
  molleCols: number,
  molleRows: number,
  excludeId?: string,
): { ok: boolean; reason?: string } {
  if (panel.factoryLocked) {
    return { ok: false, reason: 'Заводской блок СМЕРШ' };
  }
  if (molleRows > panel.rows) {
    return {
      ok: false,
      reason: `${molleRows} строп — на панели только ${panel.rows}`,
    };
  }
  if (startCol < 0 || startCol + molleCols > panel.cols) {
    return { ok: false, reason: `Не помещается в ${panel.cols} яч.` };
  }
  const filtered = placements.filter((p) => p.id !== excludeId);
  const occ = panelOccupancy(panel, filtered);
  for (let c = startCol; c < startCol + molleCols; c++) {
    if (occ[c]) {
      const runs = freeRuns(occ);
      const maxFree = runs.length ? Math.max(...runs.map((r) => r.length)) : 0;
      return {
        ok: false,
        reason: `${molleCols} яч. — не помещается, свободно ${maxFree} яч.`,
      };
    }
  }
  return { ok: true };
}

export function firstFit(
  panel: MollePanelDef,
  placements: CellPlacement[],
  molleCols: number,
  molleRows: number,
): number | null {
  if (molleRows > panel.rows || panel.factoryLocked) return null;
  const occ = panelOccupancy(panel, placements);
  for (const run of freeRuns(occ)) {
    if (run.length >= molleCols) return run.start;
  }
  return null;
}

export function occupiedCount(
  panel: MollePanelDef,
  placements: CellPlacement[],
): { used: number; free: number } {
  const occ = panelOccupancy(panel, placements);
  const used = occ.filter(Boolean).length;
  return { used, free: panel.cols - used };
}

export function newPlacementId(): string {
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** CQB Full preset as cell placements */
export function cqbFullPlacements(): CellPlacement[] {
  return [
    {
      id: 'cqb-admin',
      panelId: 'plate_chest_top',
      startCol: 1,
      slug: 'admin-podsumok-vektor',
      molleCols: 4,
      molleRows: 2,
    },
    {
      id: 'cqb-ak3',
      panelId: 'plate_chest_main',
      startCol: 0,
      slug: 'sumka-akm-3-molle',
      molleCols: 6,
      molleRows: 3,
    },
    {
      id: 'cqb-cumb-l',
      panelId: 'plate_cumb_l',
      startCol: 0,
      slug: 'sumka-akm-1-molle',
      molleCols: 2,
      molleRows: 3,
    },
    {
      id: 'cqb-cumb-r',
      panelId: 'plate_cumb_r',
      startCol: 0,
      slug: 'sumka-utiliti-molle',
      molleCols: 3,
      molleRows: 2,
    },
    {
      id: 'cqb-back',
      panelId: 'plate_back',
      startCol: 0,
      slug: 'ryukzak-minimap-molle',
      molleCols: 6,
      molleRows: 6,
    },
    {
      id: 'cqb-belt-l',
      panelId: 'belt_full',
      startCol: 0,
      slug: 'sumka-akm-2-molle',
      molleCols: 3,
      molleRows: 2,
    },
    {
      id: 'cqb-belt-r',
      panelId: 'belt_full',
      startCol: 15,
      slug: 'kobura-kp-vektor-molle',
      molleCols: 1,
      molleRows: 2,
    },
    {
      id: 'cqb-belt-back',
      panelId: 'belt_full',
      startCol: 7,
      slug: 'aptechka-mr-molle',
      molleCols: 3,
      molleRows: 2,
    },
  ];
}

export function cqbLightPlacements(): CellPlacement[] {
  return [
    {
      id: 'light-belt-ak',
      panelId: 'belt_full',
      startCol: 0,
      slug: 'sumka-akm-3-molle',
      molleCols: 6,
      molleRows: 2,
    },
    {
      id: 'light-belt-util',
      panelId: 'belt_full',
      startCol: 13,
      slug: 'sumka-utiliti-2-molle',
      molleCols: 2,
      molleRows: 2,
    },
    {
      id: 'light-belt-med',
      panelId: 'belt_full',
      startCol: 7,
      slug: 'aptechka-mr-molle',
      molleCols: 3,
      molleRows: 2,
    },
  ];
}
