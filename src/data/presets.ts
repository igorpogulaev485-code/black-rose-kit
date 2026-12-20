import type {
  CarrierKind,
  CellPlacement,
  HeadwearKind,
  KitSelection,
  MolleLoadout,
  PresetId,
  UniformBase,
} from '../types';
import {
  cqbFullPlacements,
  cqbLightPlacements,
  factorySmershPlacements,
} from './molleSystems';

export interface PresetDef {
  id: PresetId;
  title: string;
  subtitle: string;
  uniform: UniformBase;
  headwear: HeadwearKind;
  carrier: CarrierKind;
  plateSlug: string | null;
  beltSlug: string | null;
  gaiters: boolean;
  molle: MolleLoadout;
  placements: CellPlacement[];
  smershFixed: boolean;
  badge?: string;
}

export const PRESETS: PresetDef[] = [
  {
    id: 'forest_classic',
    title: 'Лес — классика',
    subtitle: 'Партизан + СМЕРШ АК + Панама · фиксированные подсумки',
    uniform: 'partizan',
    headwear: 'panama',
    carrier: 'smersh',
    plateSlug: null,
    beltSlug: null,
    gaiters: false,
    molle: {},
    placements: factorySmershPlacements(),
    smershFixed: true,
    badge: 'СМЕРШ',
  },
  {
    id: 'cqb_full',
    title: 'CQB — полный',
    subtitle: 'Комбат куртка + плитник + пояс + шлем · MOLLE заполнен',
    uniform: 'combat_jacket',
    headwear: 'helmet',
    carrier: 'plate_belt',
    plateSlug: 'pantsir-pro-mod-2',
    beltSlug: 'poyas-voin-molle-pro',
    gaiters: false,
    molle: {},
    placements: cqbFullPlacements(),
    smershFixed: false,
    badge: 'MOLLE',
  },
  {
    id: 'cqb_light',
    title: 'CQB — лёгкий',
    subtitle: 'Комбат рубашка + пояс «Воин» · только поясной MOLLE',
    uniform: 'combat_shirt',
    headwear: 'cap',
    carrier: 'belt',
    plateSlug: null,
    beltSlug: 'poyas-voin-molle-pro',
    gaiters: false,
    molle: {},
    placements: cqbLightPlacements(),
    smershFixed: false,
    badge: 'Пояс',
  },
  {
    id: 'from_scratch',
    title: 'Собрать с нуля',
    subtitle: 'Партизан + голый плитник + голый пояс · 0 подсумков',
    uniform: 'partizan',
    headwear: 'helmet',
    carrier: 'plate_belt',
    plateSlug: 'pantsir-pro-mod-2',
    beltSlug: 'poyas-voin-molle-pro',
    gaiters: false,
    molle: {},
    placements: [],
    smershFixed: false,
    badge: 'Пусто',
  },
];

export function getPreset(id: PresetId): PresetDef | undefined {
  return PRESETS.find((p) => p.id === id);
}

export function applyPreset(
  base: KitSelection,
  preset: PresetDef,
): KitSelection {
  return {
    ...base,
    presetId: preset.id,
    uniform: preset.uniform,
    headwear: preset.headwear,
    carrier: preset.carrier,
    plateSlug: preset.plateSlug,
    beltSlug: preset.beltSlug,
    gaiters: preset.gaiters,
    molle: { ...preset.molle },
    placements: preset.placements.map((p) => ({ ...p })),
  };
}

export const DEFAULT_GOGGLES = 'ochki-amparo-premium-dual';
export const DEFAULT_GLOVES = 'gloves-olive-knuckle';
export const DEFAULT_BOOTS = 'boots-combat-a66-mid';
