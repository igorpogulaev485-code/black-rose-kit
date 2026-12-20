import { PRESETS } from '../data/presets';
import { useKitStore } from '../store/useKitStore';
import type { PresetId } from '../types';

const PILL_LABELS: Partial<Record<PresetId, string>> = {
  forest_classic: 'Лес · СМЕРШ',
  cqb_full: 'CQB · Полный',
  cqb_light: 'CQB · Лёгкий',
  from_scratch: 'Собрать с нуля',
};

export function PresetPicker() {
  const presetId = useKitStore((s) => s.kit.presetId);
  const applyPresetId = useKitStore((s) => s.applyPresetId);

  return (
    <div className="preset-pills" role="list">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="listitem"
          className={
            'preset-pill' +
            (presetId === p.id || (presetId === 'custom' && p.id === 'from_scratch')
              ? ' is-active'
              : '')
          }
          onClick={() => applyPresetId(p.id)}
          title={p.subtitle}
        >
          {PILL_LABELS[p.id] ?? p.title}
        </button>
      ))}
    </div>
  );
}
