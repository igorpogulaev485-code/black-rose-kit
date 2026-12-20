import { useEffect, useState } from 'react';
import {
  CARRIER_LABEL,
  GEAR_COLOR_LABEL,
  HEADWEAR_LABEL,
  STUDIO_STAGE_BG,
  UNIFORM_LABEL,
  getBootsOverlayUrl,
  getGaitersOverlayUrl,
  getGlovesOverlayUrl,
  getGogglesOverlayUrl,
  headwearOverlayUrl,
  studioKitKind,
  studioRenderUrl,
} from '../data/studioRenders';
import { useKitStore } from '../store/useKitStore';
import type {
  CarrierKind,
  HeadwearKind,
  UniformBase,
  ViewSide,
} from '../types';

const HEADWEAR_OPTIONS: HeadwearKind[] = ['panama', 'cap', 'helmet', 'none'];
const UNIFORM_OPTIONS: UniformBase[] = [
  'partizan',
  'combat_shirt',
  'combat_jacket',
];
const CARRIER_OPTIONS: CarrierKind[] = [
  'smersh',
  'plate_belt',
  'plate',
  'belt',
  'none',
];
const VIEW_SIDES: ViewSide[] = ['front', 'back'];

const GOGGLES_OVERLAY_SLUGS = [
  'ochki-pmx-g-4610st',
  'ochki-pmx-g-4680s-smoke',
  'ochki-pmx-g-4630s-yellow',
  'ochki-amparo-premium-dual',
  'ochki-tactical-closed-smoke',
  'ochki-pmx-gb27wmd-setka',
] as const;

const GLOVES_OVERLAY_SLUGS = [
  'gloves-olive-knuckle',
  'gloves-force-time',
  'gloves-mechanix-fastfit',
] as const;

const BOOTS_OVERLAY_SLUGS = [
  'boots-combat-a66-mid',
  'boots-combat-alment-aphelion',
  'boots-combat-asolo-nuptse',
  'boots-trek-a66-olive',
  'boots-trek-thb-torres',
  'boots-trek-dolomite-tofana',
  'boots-bertsy-black',
  'boots-bertsy-olive',
] as const;

/**
 * Studio-grade fighter stage: base PNG + boots / gaiters / gloves / headwear / goggles.
 * Smooth crossfade when side, uniform, carrier, or gear color changes.
 * Overlay swaps stay pixel-aligned with no layout shift.
 * Stack order: base < boots < gaiters < gloves < headwear < goggles.
 */
export function FighterCompositor() {
  const kit = useKitStore((s) => s.kit);
  const side = useKitStore((s) => s.side);
  const gearColor = kit.gearColor ?? 'spektr';
  const url = studioRenderUrl(kit.carrier, kit.uniform, side, gearColor);
  const overlayUrl = headwearOverlayUrl(
    kit.carrier,
    kit.headwear,
    side,
    gearColor,
  );
  const bootsUrl = getBootsOverlayUrl(kit.bootsSlug, side);
  const gaitersUrl = kit.gaiters
    ? getGaitersOverlayUrl(kit.uniform, gearColor, side)
    : null;
  const glovesUrl = getGlovesOverlayUrl(kit.glovesSlug, side);
  const gogglesUrl = getGogglesOverlayUrl(kit.gogglesSlug, side);
  const kind = studioKitKind(kit.carrier);

  const [shown, setShown] = useState(url);
  const [next, setNext] = useState<string | null>(null);
  const [shownOverlay, setShownOverlay] = useState<string | null>(overlayUrl);
  const [pendingOverlay, setPendingOverlay] = useState<string | null>(null);
  const [shownBoots, setShownBoots] = useState<string | null>(bootsUrl);
  const [pendingBoots, setPendingBoots] = useState<string | null>(null);
  const [shownGaiters, setShownGaiters] = useState<string | null>(gaitersUrl);
  const [pendingGaiters, setPendingGaiters] = useState<string | null>(null);
  const [shownGloves, setShownGloves] = useState<string | null>(glovesUrl);
  const [pendingGloves, setPendingGloves] = useState<string | null>(null);
  const [shownGoggles, setShownGoggles] = useState<string | null>(gogglesUrl);
  const [pendingGoggles, setPendingGoggles] = useState<string | null>(null);

  useEffect(() => {
    if (url === shown || url === next) return;
    setNext(url);
  }, [url, shown, next]);

  // Preload all uniform × carrier × side bases for the active gear color.
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const uniform of UNIFORM_OPTIONS) {
        for (const carrier of CARRIER_OPTIONS) {
          const preloadUrl = studioRenderUrl(
            carrier,
            uniform,
            viewSide,
            gearColor,
          );
          const img = new Image();
          img.src = preloadUrl;
        }
      }
    }
  }, [gearColor]);

  // Preload overlays for both head geometries + gear color (both sides).
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const headwear of HEADWEAR_OPTIONS) {
        for (const carrier of CARRIER_OPTIONS) {
          const preloadUrl = headwearOverlayUrl(
            carrier,
            headwear,
            viewSide,
            gearColor,
          );
          if (!preloadUrl) continue;
          const img = new Image();
          img.src = preloadUrl;
        }
      }
    }
  }, [gearColor]);

  // Preload gaiters overlays for both uniform families × gear color (both sides).
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const uniform of UNIFORM_OPTIONS) {
        const preloadUrl = getGaitersOverlayUrl(uniform, gearColor, viewSide);
        const img = new Image();
        img.src = preloadUrl;
      }
    }
  }, [gearColor]);

  // Preload all 6 front goggles overlays once.
  useEffect(() => {
    for (const slug of GOGGLES_OVERLAY_SLUGS) {
      const preloadUrl = getGogglesOverlayUrl(slug, 'front');
      if (!preloadUrl) continue;
      const img = new Image();
      img.src = preloadUrl;
    }
  }, []);

  // Preload all 3 gloves models × both sides once.
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const slug of GLOVES_OVERLAY_SLUGS) {
        const preloadUrl = getGlovesOverlayUrl(slug, viewSide);
        if (!preloadUrl) continue;
        const img = new Image();
        img.src = preloadUrl;
      }
    }
  }, []);

  // Preload all 8 boots models × both sides once.
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const slug of BOOTS_OVERLAY_SLUGS) {
        const preloadUrl = getBootsOverlayUrl(slug, viewSide);
        if (!preloadUrl) continue;
        const img = new Image();
        img.src = preloadUrl;
      }
    }
  }, []);

  useEffect(() => {
    if (overlayUrl === shownOverlay) {
      setPendingOverlay(null);
      return;
    }
    if (overlayUrl === null) {
      setShownOverlay(null);
      setPendingOverlay(null);
      return;
    }
    setPendingOverlay(overlayUrl);
  }, [overlayUrl, shownOverlay]);

  useEffect(() => {
    if (bootsUrl === shownBoots) {
      setPendingBoots(null);
      return;
    }
    if (bootsUrl === null) {
      setShownBoots(null);
      setPendingBoots(null);
      return;
    }
    setPendingBoots(bootsUrl);
  }, [bootsUrl, shownBoots]);

  useEffect(() => {
    if (gaitersUrl === shownGaiters) {
      setPendingGaiters(null);
      return;
    }
    if (gaitersUrl === null) {
      setShownGaiters(null);
      setPendingGaiters(null);
      return;
    }
    setPendingGaiters(gaitersUrl);
  }, [gaitersUrl, shownGaiters]);

  useEffect(() => {
    if (glovesUrl === shownGloves) {
      setPendingGloves(null);
      return;
    }
    if (glovesUrl === null) {
      setShownGloves(null);
      setPendingGloves(null);
      return;
    }
    setPendingGloves(glovesUrl);
  }, [glovesUrl, shownGloves]);

  useEffect(() => {
    if (gogglesUrl === shownGoggles) {
      setPendingGoggles(null);
      return;
    }
    if (gogglesUrl === null) {
      setShownGoggles(null);
      setPendingGoggles(null);
      return;
    }
    setPendingGoggles(gogglesUrl);
  }, [gogglesUrl, shownGoggles]);

  return (
    <div
      className="fighter-stage studio-stage"
      role="img"
      aria-label={`Боец · ${UNIFORM_LABEL[kit.uniform]} · ${CARRIER_LABEL[kit.carrier]} · ${kind === 'forest' ? 'лес' : 'CQB'} · ${HEADWEAR_LABEL[kit.headwear]} · ${GEAR_COLOR_LABEL[gearColor]}${kit.bootsSlug ? ' · ботинки' : ''}${kit.gaiters ? ' · гамаши' : ''}${kit.glovesSlug ? ' · перчатки' : ''}${kit.gogglesSlug ? ' · очки' : ''} · ${side === 'front' ? 'спереди' : 'со спины'}`}
      style={{ background: STUDIO_STAGE_BG }}
    >
      <img className="studio-render is-base" src={shown} alt="" draggable={false} />
      {next && (
        <img
          className="studio-render is-incoming"
          src={next}
          alt=""
          draggable={false}
          onLoad={() => {
            window.setTimeout(() => {
              setShown(next);
              setNext(null);
            }, 180);
          }}
        />
      )}
      {shownBoots && (
        <img
          className="studio-render studio-boots-overlay"
          src={shownBoots}
          alt=""
          draggable={false}
        />
      )}
      {pendingBoots && pendingBoots !== shownBoots && (
        <img
          className="studio-render studio-boots-overlay is-incoming"
          src={pendingBoots}
          alt=""
          draggable={false}
          onLoad={() => {
            setShownBoots(pendingBoots);
            setPendingBoots(null);
          }}
        />
      )}
      {shownGaiters && (
        <img
          className="studio-render studio-gaiters-overlay"
          src={shownGaiters}
          alt=""
          draggable={false}
        />
      )}
      {pendingGaiters && pendingGaiters !== shownGaiters && (
        <img
          className="studio-render studio-gaiters-overlay is-incoming"
          src={pendingGaiters}
          alt=""
          draggable={false}
          onLoad={() => {
            setShownGaiters(pendingGaiters);
            setPendingGaiters(null);
          }}
        />
      )}
      {shownGloves && (
        <img
          className="studio-render studio-gloves-overlay"
          src={shownGloves}
          alt=""
          draggable={false}
        />
      )}
      {pendingGloves && pendingGloves !== shownGloves && (
        <img
          className="studio-render studio-gloves-overlay is-incoming"
          src={pendingGloves}
          alt=""
          draggable={false}
          onLoad={() => {
            setShownGloves(pendingGloves);
            setPendingGloves(null);
          }}
        />
      )}
      {shownOverlay && (
        <img
          className="studio-render studio-headwear-overlay"
          src={shownOverlay}
          alt=""
          draggable={false}
        />
      )}
      {pendingOverlay && pendingOverlay !== shownOverlay && (
        <img
          className="studio-render studio-headwear-overlay is-incoming"
          src={pendingOverlay}
          alt=""
          draggable={false}
          onLoad={() => {
            setShownOverlay(pendingOverlay);
            setPendingOverlay(null);
          }}
        />
      )}
      {shownGoggles && (
        <img
          className="studio-render studio-goggles-overlay"
          src={shownGoggles}
          alt=""
          draggable={false}
        />
      )}
      {pendingGoggles && pendingGoggles !== shownGoggles && (
        <img
          className="studio-render studio-goggles-overlay is-incoming"
          src={pendingGoggles}
          alt=""
          draggable={false}
          onLoad={() => {
            setShownGoggles(pendingGoggles);
            setPendingGoggles(null);
          }}
        />
      )}
    </div>
  );
}
