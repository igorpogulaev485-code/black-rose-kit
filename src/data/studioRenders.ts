import { assetUrl } from '../lib/assetUrl';
import type {
  CarrierKind,
  GearColor,
  HeadwearKind,
  UniformBase,
  ViewSide,
} from '../types';
import { carrierIsSmersh } from './molleZones';

export type StudioKitKind = 'forest' | 'cqb';

/** Map current kit carrier → forest (СМЕРШ) vs CQB (plate/belt) kit family. */
export function studioKitKind(carrier: CarrierKind): StudioKitKind {
  return carrierIsSmersh(carrier) ? 'forest' : 'cqb';
}

/**
 * Studio base fighter PNG for the current uniform × carrier × color × side.
 * 3 uniforms × 2 carrier families × 2 colors × 2 sides = 24 base renders.
 */
export function studioRenderUrl(
  carrier: CarrierKind,
  uniform: UniformBase,
  side: ViewSide,
  gearColor: GearColor,
): string {
  const color = gearColor === 'olive' ? 'olive' : 'spektr';

  if (carrierIsSmersh(carrier)) {
    if (uniform === 'combat_shirt') {
      return assetUrl(`renders/combat_shirt_smersh_${color}_${side}.png`);
    }
    if (uniform === 'combat_jacket') {
      return assetUrl(`renders/combat_jacket_smersh_${color}_${side}.png`);
    }
    // partizan → legacy Лес СМЕРШ bases
    return assetUrl(`renders/les_smersh_${color}_${side}.png`);
  }

  // CQB / plate_belt / plate / belt / none
  if (uniform === 'combat_shirt') {
    return assetUrl(`renders/combat_shirt_plate_belt_${color}_${side}.png`);
  }
  if (uniform === 'partizan') {
    return assetUrl(`renders/partizan_plate_belt_${color}_${side}.png`);
  }
  // combat_jacket → legacy CQB plate+belt bases
  return assetUrl(`renders/cqb_plate_belt_${color}_${side}.png`);
}

/**
 * RGBA headwear overlay stacked on the studio base render.
 * Kit family follows carrier only (uniform does not change overlay paths):
 * - Forest (СМЕРШ) base → panama is baked in
 * - CQB (plate/belt) base → helmet is baked in (cover follows gearColor)
 */
export function headwearOverlayUrl(
  carrier: CarrierKind,
  headwear: HeadwearKind,
  side: ViewSide,
  gearColor: GearColor,
): string | null {
  const kit = studioKitKind(carrier);

  if (kit === 'forest' && headwear === 'panama') return null;
  if (kit === 'cqb' && headwear === 'helmet') return null;

  const key =
    headwear === 'helmet'
      ? gearColor === 'olive'
        ? 'helmet_olive'
        : 'helmet_spektr'
      : headwear;

  return assetUrl(`renders/headwear/head_${kit}_${key}_${side}.png`);
}

export const GEAR_COLOR_LABEL: Record<GearColor, string> = {
  spektr: 'Спектр',
  olive: 'Олива',
};

export const HEADWEAR_LABEL: Record<HeadwearKind, string> = {
  panama: 'Панама',
  cap: 'Кепка',
  helmet: 'Шлем',
  none: 'Без головного убора',
};

export const UNIFORM_LABEL: Record<UniformBase, string> = {
  partizan: 'Партизан',
  combat_shirt: 'Комбат рубашка',
  combat_jacket: 'Комбат куртка',
};

export const STUDIO_STAGE_BG = '#10120f';
