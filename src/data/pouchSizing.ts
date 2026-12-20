/** Real MOLLE/PALS footprint for SSO catalog pouches. */

export interface PouchFootprint {
  molleCols: number;
  molleRows: number;
  /** Short label for grid badge (readable even in 1-cell) */
  shortName: string;
  /** Ultra-short code for 1-cell badges */
  code: string;
  /** Compatible panel tags */
  zones: Array<
    | 'plate_front'
    | 'plate_back'
    | 'plate_cummerbund'
    | 'belt'
    | 'smersh_free'
    | 'smersh_strap'
  >;
}

const Z_PLATE = ['plate_front', 'plate_back', 'plate_cummerbund'] as const;
const Z_ALL_PLATE = [...Z_PLATE, 'belt'] as const;

export const POUCH_FOOTPRINTS: Record<string, PouchFootprint> = {
  // 1 cell
  'kobura-kp-pm-molle': {
    molleCols: 1,
    molleRows: 2,
    shortName: 'Кобура ПМ',
    code: 'ПМ',
    zones: ['belt', 'plate_cummerbund', 'smersh_free'],
  },
  'kobura-kp-1-pya-molle': {
    molleCols: 1,
    molleRows: 2,
    shortName: 'Кобура ПЯ',
    code: 'ПЯ',
    zones: ['belt', 'plate_cummerbund', 'smersh_free'],
  },
  'kobura-kp-vektor-molle': {
    molleCols: 1,
    molleRows: 2,
    shortName: 'Кобура',
    code: 'Коб.',
    zones: ['belt', 'plate_cummerbund', 'smersh_free'],
  },

  // 2 cells
  'sumka-akm-1-molle': {
    molleCols: 2,
    molleRows: 3,
    shortName: 'АКМ 1',
    code: 'АК1',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-akm-1-raid': {
    molleCols: 2,
    molleRows: 3,
    shortName: 'АКМ 1 RAID',
    code: 'АК1',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-ak-1-grad-m': {
    molleCols: 2,
    molleRows: 3,
    shortName: 'АК 1 Град',
    code: 'АК1',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-1ak103-molle': {
    molleCols: 2,
    molleRows: 3,
    shortName: '1АК103',
    code: 'АК',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-prg-2-molle': {
    molleCols: 2,
    molleRows: 2,
    shortName: 'ПРГ 2',
    code: 'ПРГ',
    zones: [...Z_ALL_PLATE, 'smersh_free', 'smersh_strap'],
  },
  'sumka-pkm-1-molle': {
    molleCols: 2,
    molleRows: 3,
    shortName: 'ПКМ 1',
    code: 'ПКМ',
    zones: ['plate_front', 'belt', 'smersh_free'],
  },

  // 2–3 cells
  'sumka-sbm-ak': {
    molleCols: 3,
    molleRows: 2,
    shortName: 'СБМ',
    code: 'СБМ',
    zones: ['belt', 'plate_cummerbund', 'smersh_free'],
  },
  'sumka-utiliti-2-molle': {
    molleCols: 2,
    molleRows: 2,
    shortName: 'Утил. 2',
    code: 'Ут2',
    zones: [...Z_ALL_PLATE, 'smersh_free', 'smersh_strap'],
  },
  'sumka-grom-pro': {
    molleCols: 2,
    molleRows: 2,
    shortName: 'Гром',
    code: 'Гром',
    zones: [...Z_ALL_PLATE, 'smersh_free', 'smersh_strap'],
  },

  // 3–4 cells
  'sumka-akm-2-molle': {
    molleCols: 3,
    molleRows: 3,
    shortName: 'АКМ 2',
    code: 'АК2',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-akm-2-raid': {
    molleCols: 3,
    molleRows: 3,
    shortName: 'АКМ 2 RAID',
    code: 'АК2',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-ak-2-grad-m': {
    molleCols: 3,
    molleRows: 3,
    shortName: 'АК 2 Град',
    code: 'АК2',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-ak-2-molle-besshum': {
    molleCols: 3,
    molleRows: 3,
    shortName: 'АК 2',
    code: 'АК2',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'sumka-akm-2-modulnyy': {
    molleCols: 3,
    molleRows: 3,
    shortName: 'АКМ 2 мод.',
    code: 'АК2',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },
  'aptechka-mr-molle': {
    molleCols: 3,
    molleRows: 2,
    shortName: 'IFAK MR',
    code: 'IFAK',
    zones: ['belt', 'plate_cummerbund', 'plate_back', 'smersh_free'],
  },
  'aptechka-mr-pro-molle': {
    molleCols: 3,
    molleRows: 2,
    shortName: 'IFAK PRO',
    code: 'IFAK',
    zones: ['belt', 'plate_cummerbund', 'plate_back', 'smersh_free'],
  },
  'sumka-utiliti-molle': {
    molleCols: 3,
    molleRows: 2,
    shortName: 'Утилита',
    code: 'Утил',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  },

  // 4–6 cells
  'admin-podsumok-vektor': {
    molleCols: 4,
    molleRows: 2,
    shortName: 'Админ',
    code: 'Адм',
    zones: ['plate_front'],
  },
  'aptechka-bolshaya-molle': {
    molleCols: 4,
    molleRows: 3,
    shortName: 'Аптечка Б',
    code: 'Апт',
    zones: ['plate_back', 'belt', 'smersh_free'],
  },
  'sumka-spp-molle': {
    molleCols: 4,
    molleRows: 3,
    shortName: 'СПП',
    code: 'СПП',
    zones: ['plate_back', 'belt', 'smersh_free'],
  },

  // 6 cells
  'sumka-akm-3-molle': {
    molleCols: 6,
    molleRows: 3,
    shortName: 'АКМ 3',
    code: 'АК3',
    zones: ['plate_front', 'belt'],
  },
  'sumka-4ak-2rg-2rsp': {
    molleCols: 6,
    molleRows: 3,
    shortName: '4АК комбо',
    code: '4АК',
    zones: ['plate_front', 'belt'],
  },
  'chekhol-dlya-pitevoy-sistemy-molle': {
    molleCols: 6,
    molleRows: 6,
    shortName: 'Гидратор',
    code: 'Гидр',
    zones: ['plate_back'],
  },
  'ryukzak-minimap-molle': {
    molleCols: 6,
    molleRows: 6,
    shortName: 'Minimap',
    code: 'Map',
    zones: ['plate_back'],
  },
  'ryukzak-map-molle': {
    molleCols: 6,
    molleRows: 6,
    shortName: 'MAP',
    code: 'MAP',
    zones: ['plate_back'],
  },
  'ryukzak-adler': {
    molleCols: 6,
    molleRows: 6,
    shortName: 'Адлер',
    code: 'Адл',
    zones: ['plate_back'],
  },
  'ryukzak-bobr-m': {
    molleCols: 6,
    molleRows: 6,
    shortName: 'Бобр М',
    code: 'Бобр',
    zones: ['plate_back'],
  },
};

export function getFootprint(slug: string): PouchFootprint | undefined {
  return POUCH_FOOTPRINTS[slug];
}

export function defaultFootprint(slot: string): PouchFootprint {
  if (slot.includes('holster')) {
    return {
      molleCols: 1,
      molleRows: 2,
      shortName: 'Кобура',
      code: 'Коб.',
      zones: ['belt'],
    };
  }
  if (slot.includes('admin')) {
    return {
      molleCols: 4,
      molleRows: 2,
      shortName: 'Админ',
      code: 'Адм',
      zones: ['plate_front'],
    };
  }
  if (slot.includes('med')) {
    return {
      molleCols: 3,
      molleRows: 2,
      shortName: 'Аптечка',
      code: 'Апт',
      zones: ['belt', 'plate_back', 'smersh_free'],
    };
  }
  if (slot.includes('backpack') || slot.includes('hydration')) {
    return {
      molleCols: 6,
      molleRows: 6,
      shortName: 'Рюкзак',
      code: 'Рюк',
      zones: ['plate_back'],
    };
  }
  return {
    molleCols: 2,
    molleRows: 2,
    shortName: 'Подсумок',
    code: 'Под',
    zones: [...Z_ALL_PLATE, 'smersh_free'],
  };
}

export function gridLabel(fp: PouchFootprint, molleCols: number): string {
  return molleCols <= 1 ? fp.code : fp.shortName;
}
