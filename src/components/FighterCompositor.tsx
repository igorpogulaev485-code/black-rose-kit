import { useEffect, useState } from 'react';
import {
  GEAR_COLOR_LABEL,
  STUDIO_STAGE_BG,
  studioKitKind,
  studioRenderUrl,
} from '../data/studioRenders';
import { useKitStore } from '../store/useKitStore';

/**
 * Studio-grade fighter stage: one cohesive PNG per kit/side/color.
 * Smooth crossfade when side, Лес/CQB kit, or gear color changes.
 */
export function FighterCompositor() {
  const kit = useKitStore((s) => s.kit);
  const side = useKitStore((s) => s.side);
  const gearColor = kit.gearColor ?? 'spektr';
  const url = studioRenderUrl(kit.carrier, side, gearColor);
  const kind = studioKitKind(kit.carrier);

  const [shown, setShown] = useState(url);
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    if (url === shown || url === next) return;
    setNext(url);
  }, [url, shown, next]);

  return (
    <div
      className="fighter-stage studio-stage"
      role="img"
      aria-label={`Боец · ${kind === 'forest' ? 'Лес СМЕРШ' : 'CQB'} · ${GEAR_COLOR_LABEL[gearColor]} · ${side === 'front' ? 'спереди' : 'со спины'}`}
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
            // Allow CSS fade-in then commit
            window.setTimeout(() => {
              setShown(next);
              setNext(null);
            }, 180);
          }}
        />
      )}
    </div>
  );
}
