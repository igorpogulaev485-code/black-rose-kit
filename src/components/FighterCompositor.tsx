import { useEffect, useRef, useState } from 'react';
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
import type { ViewSide } from '../types';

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

  const crossfadeTimerRef = useRef<number | null>(null);
  const latestUrlRef = useRef(url);
  latestUrlRef.current = url;

  const clearCrossfadeTimer = () => {
    if (crossfadeTimerRef.current != null) {
      window.clearTimeout(crossfadeTimerRef.current);
      crossfadeTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (url === shown) {
      clearCrossfadeTimer();
      setNext(null);
      return;
    }
    if (url === next) return;
    setNext(url);
  }, [url, shown, next]);

  useEffect(() => () => clearCrossfadeTimer(), []);

  // Preload only the opposite side of the current active combination.
  useEffect(() => {
    const opposite: ViewSide = side === 'front' ? 'back' : 'front';
    const candidates = [
      studioRenderUrl(kit.carrier, kit.uniform, opposite, gearColor),
      headwearOverlayUrl(kit.carrier, kit.headwear, opposite, gearColor),
      getBootsOverlayUrl(kit.bootsSlug, opposite),
      kit.gaiters
        ? getGaitersOverlayUrl(kit.uniform, gearColor, opposite)
        : null,
      getGlovesOverlayUrl(kit.glovesSlug, opposite),
      getGogglesOverlayUrl(kit.gogglesSlug, opposite),
    ];
    for (const preloadUrl of candidates) {
      if (!preloadUrl) continue;
      const img = new Image();
      img.src = preloadUrl;
    }
  }, [
    side,
    kit.carrier,
    kit.uniform,
    kit.headwear,
    kit.bootsSlug,
    kit.gaiters,
    kit.glovesSlug,
    kit.gogglesSlug,
    gearColor,
  ]);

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
            const loadedUrl = next;
            if (loadedUrl !== latestUrlRef.current) return;
            clearCrossfadeTimer();
            crossfadeTimerRef.current = window.setTimeout(() => {
              if (latestUrlRef.current !== loadedUrl) {
                setNext(null);
                return;
              }
              setShown(loadedUrl);
              setNext(null);
              crossfadeTimerRef.current = null;
            }, 180);
          }}
          onError={() => {
            clearCrossfadeTimer();
            setNext(null);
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
          onError={() => setPendingBoots(null)}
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
          onError={() => setPendingGaiters(null)}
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
          onError={() => setPendingGloves(null)}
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
          onError={() => setPendingOverlay(null)}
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
          onError={() => setPendingGoggles(null)}
        />
      )}
    </div>
  );
}
