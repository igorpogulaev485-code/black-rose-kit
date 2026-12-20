import { assetUrl } from '../lib/assetUrl';
import type { CarrierKind, GearColor, HeadwearKind, ViewSide } from '../types';
import { carrierIsSmersh } from './molleZones';

export type StudioKitKind = 'forest' | 'cqb';

/** Map current kit carrier → which of the 8 studio renders to show. */
export function studioKitKind(carrier: CarrierKind): StudioKitKind {
  return carrierIsSmersh(carrier) ? 'forest' : 'cqb';
}

export function studioRenderUrl(
  carrier: CarrierKind,
  side: ViewSide,
  gearColor: GearColor,
): string {
  const kit = studioKitKind(carrier);
  const color = gearColor === 'olive' ? 'olive' : 'spektr';
  if (kit === 'forest') {
    return assetUrl(`renders/les_smersh_${color}_${side}.png`);
  }
  return assetUrl(`renders/cqb_plate_belt_${color}_${side}.png`);
}

/**
 * RGBA headwear overlay stacked on the studio base render.
 * Returns null when the base already wears that headwear natively:
 * - Forest (СМЕРШ) base → panama
 * - CQB (plate/belt) base → helmet (cover follows gearColor)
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

export const STUDIO_STAGE_BG = '#10120f';
