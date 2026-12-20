import { useEffect, useState } from 'react';
import {
  GEAR_COLOR_LABEL,
  HEADWEAR_LABEL,
  STUDIO_STAGE_BG,
  UNIFORM_LABEL,
  headwearOverlayUrl,
  studioKitKind,
  studioRenderUrl,
} from '../data/studioRenders';
import { useKitStore } from '../store/useKitStore';
import type { HeadwearKind, UniformBase, ViewSide } from '../types';

const HEADWEAR_OPTIONS: HeadwearKind[] = ['panama', 'cap', 'helmet', 'none'];
const UNIFORM_OPTIONS: UniformBase[] = [
  'partizan',
  'combat_shirt',
  'combat_jacket',
];
const VIEW_SIDES: ViewSide[] = ['front', 'back'];

/**
 * Studio-grade fighter stage: base PNG + optional headwear overlay.
 * Smooth crossfade when side, uniform, Лес/CQB kit, or gear color changes.
 * Headwear swaps stay pixel-aligned with no layout shift.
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
  const kind = studioKitKind(kit.carrier);

  const [shown, setShown] = useState(url);
  const [next, setNext] = useState<string | null>(null);
  const [shownOverlay, setShownOverlay] = useState<string | null>(overlayUrl);
  const [pendingOverlay, setPendingOverlay] = useState<string | null>(null);

  useEffect(() => {
    if (url === shown || url === next) return;
    setNext(url);
  }, [url, shown, next]);

  // Preload all uniform × side bases for the active carrier + gear color.
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const uniform of UNIFORM_OPTIONS) {
        const preloadUrl = studioRenderUrl(
          kit.carrier,
          uniform,
          viewSide,
          gearColor,
        );
        const img = new Image();
        img.src = preloadUrl;
      }
    }
  }, [kit.carrier, gearColor]);

  // Preload overlays for the active kit + gear color (both sides).
  useEffect(() => {
    for (const viewSide of VIEW_SIDES) {
      for (const headwear of HEADWEAR_OPTIONS) {
        const preloadUrl = headwearOverlayUrl(
          kit.carrier,
          headwear,
          viewSide,
          gearColor,
        );
        if (!preloadUrl) continue;
        const img = new Image();
        img.src = preloadUrl;
      }
    }
  }, [kit.carrier, gearColor]);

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

  return (
    <div
      className="fighter-stage studio-stage"
      role="img"
      aria-label={`Боец · ${UNIFORM_LABEL[kit.uniform]} · ${kind === 'forest' ? 'Лес СМЕРШ' : 'CQB'} · ${HEADWEAR_LABEL[kit.headwear]} · ${GEAR_COLOR_LABEL[gearColor]} · ${side === 'front' ? 'спереди' : 'со спины'}`}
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
    </div>
  );
}
