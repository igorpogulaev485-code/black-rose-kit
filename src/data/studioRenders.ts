import { assetUrl } from '../lib/assetUrl';
import type { CarrierKind, GearColor, ViewSide } from '../types';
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

export const GEAR_COLOR_LABEL: Record<GearColor, string> = {
  spektr: 'Спектр',
  olive: 'Олива',
};

export const STUDIO_STAGE_BG = '#10120f';
