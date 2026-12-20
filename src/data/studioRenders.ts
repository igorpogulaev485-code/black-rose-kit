import { assetUrl } from '../lib/assetUrl';
import type {
  CarrierKind,
  GearColor,
  HeadwearKind,
  UniformBase,
  ViewSide,
} from '../types';

export type StudioKitKind = 'forest' | 'cqb';

/**
 * Head geometry family for overlays:
 * - plate / plate_belt bases bake in FAST helmet → cqb
 * - smersh / belt / none bases bake in panama → forest
 */
export function studioKitKind(carrier: CarrierKind): StudioKitKind {
  return carrier === 'plate' || carrier === 'plate_belt' ? 'cqb' : 'forest';
}

/**
 * Studio base fighter PNG for the current uniform × carrier × color × side.
 * 3 uniforms × 5 carriers (none skips color) with legacy filename aliases
 * for partizan/smersh and combat_jacket/plate_belt.
 */
export function studioRenderUrl(
  carrier: CarrierKind,
  uniform: UniformBase,
  side: ViewSide,
  gearColor: GearColor,
): string {
  const color = gearColor === 'olive' ? 'olive' : 'spektr';

  if (carrier === 'none') {
    return assetUrl(`renders/${uniform}_none_${side}.png`);
  }

  if (carrier === 'smersh') {
    if (uniform === 'partizan') {
      return assetUrl(`renders/les_smersh_${color}_${side}.png`);
    }
    return assetUrl(`renders/${uniform}_smersh_${color}_${side}.png`);
  }

  if (carrier === 'plate_belt') {
    if (uniform === 'combat_jacket') {
      return assetUrl(`renders/cqb_plate_belt_${color}_${side}.png`);
    }
    return assetUrl(`renders/${uniform}_plate_belt_${color}_${side}.png`);
  }

  if (carrier === 'plate') {
    return assetUrl(`renders/${uniform}_plate_${color}_${side}.png`);
  }

  // belt
  return assetUrl(`renders/${uniform}_belt_${color}_${side}.png`);
}

/**
 * RGBA headwear overlay stacked on the studio base render.
 * Geometry follows carrier (not uniform):
 * - plate_belt / plate → FAST helmet baked in (cqb heads)
 * - smersh / belt / none → panama baked in (forest heads)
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

/**
 * RGBA gaiters overlay stacked on the studio base render.
 * Filenames collapse combat_shirt / combat_jacket → `combat`.
 */
export function getGaitersOverlayUrl(
  uniform: UniformBase,
  gearColor: GearColor,
  side: ViewSide,
): string {
  const kit = uniform === 'partizan' ? 'partizan' : 'combat';
  const color = gearColor === 'olive' ? 'olive' : 'spektr';
  return assetUrl(`renders/gaiters/gaiters_${kit}_${color}_${side}.png`);
}

/** Catalog slug → goggles overlay filename stem (`goggles_<stem>_front.png`). */
const GOGGLES_OVERLAY_BY_SLUG: Record<string, string> = {
  'ochki-pmx-g-4610st': 'open_clear',
  'ochki-pmx-g-4680s-smoke': 'open_smoke',
  'ochki-pmx-g-4630s-yellow': 'open_yellow',
  'ochki-amparo-premium-dual': 'closed_clear',
  'ochki-tactical-closed-smoke': 'closed_smoke',
  'ochki-pmx-gb27wmd-setka': 'closed_mesh',
};

/**
 * RGBA goggles overlay for the selected catalog slug.
 * Front-only; returns null for back view or missing selection.
 * Unknown slugs fall back to open clear so the stage stays coherent.
 */
export function getGogglesOverlayUrl(
  gogglesSlug: string | null | undefined,
  side: 'front' | 'back',
): string | null {
  if (side === 'back' || !gogglesSlug) return null;
  const variant = GOGGLES_OVERLAY_BY_SLUG[gogglesSlug] ?? 'open_clear';
  return assetUrl(`renders/goggles/goggles_${variant}_front.png`);
}

/** Catalog slug → gloves overlay filename stem (`gloves_<stem>_{front|back}.png`). */
const GLOVES_OVERLAY_BY_SLUG: Record<string, string> = {
  'gloves-olive-knuckle': 'gloves_olive_knuckle',
  'gloves-force-time': 'gloves_force_time',
  'gloves-mechanix-fastfit': 'gloves_mechanix_fastfit',
};

/**
 * RGBA gloves overlay for the selected catalog slug.
 * Front and back; returns null when no gloves are selected or slug is unknown.
 */
export function getGlovesOverlayUrl(
  glovesSlug: string | null | undefined,
  side: 'front' | 'back',
): string | null {
  if (!glovesSlug) return null;
  const stem = GLOVES_OVERLAY_BY_SLUG[glovesSlug];
  if (!stem) return null;
  return assetUrl(`renders/gloves/${stem}_${side}.png`);
}

/** Catalog slug → boots overlay filename stem (`boots_<stem>_{front|back}.png`). */
const BOOTS_OVERLAY_BY_SLUG: Record<string, string> = {
  'boots-combat-a66-mid': 'boots_combat_a66_mid',
  'boots-combat-alment-aphelion': 'boots_combat_alment_aphelion',
  'boots-combat-asolo-nuptse': 'boots_combat_asolo_nuptse',
  'boots-trek-a66-olive': 'boots_trek_a66_olive',
  'boots-trek-thb-torres': 'boots_trek_thb_torres',
  'boots-trek-dolomite-tofana': 'boots_trek_dolomite_tofana',
  'boots-bertsy-black': 'boots_bertsy_black',
  'boots-bertsy-olive': 'boots_bertsy_olive',
};

/**
 * RGBA boots overlay for the selected catalog slug.
 * Front and back; returns null when no boots are selected or slug is unknown.
 */
export function getBootsOverlayUrl(
  bootsSlug: string | null | undefined,
  side: 'front' | 'back',
): string | null {
  if (!bootsSlug) return null;
  const stem = BOOTS_OVERLAY_BY_SLUG[bootsSlug];
  if (!stem) return null;
  return assetUrl(`renders/boots/${stem}_${side}.png`);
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

export const CARRIER_LABEL: Record<CarrierKind, string> = {
  smersh: 'СМЕРШ АК',
  plate_belt: 'Плейт + пояс',
  plate: 'Плейт',
  belt: 'Пояс',
  none: 'Без носителя',
};

export const STUDIO_STAGE_BG = '#10120f';
