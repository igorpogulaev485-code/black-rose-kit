import { useMemo } from 'react';
import { FighterCompositor } from './FighterCompositor';
import { MolleSchematic } from './MolleSchematic';
import { PresetPicker } from './PresetPicker';
import { GEAR_COLOR_LABEL } from '../data/studioRenders';
import { carrierIsSmersh } from '../data/molleZones';
import { useKitStore } from '../store/useKitStore';
import type { GearColor, KitSelection } from '../types';

function beltLabel(beltSlug: string | null): string {
  return beltSlug === 'poyas-pecheneg-molle' ? 'Пояс Печенег' : 'Пояс Воин';
}

function summaryLine(kit: KitSelection): string {
  const parts: string[] = [];
  if (kit.uniform === 'partizan') parts.push('Партизан');
  if (kit.uniform === 'combat_shirt') parts.push('Комбат рубашка');
  if (kit.uniform === 'combat_jacket') parts.push('Комбат куртка');
  if (kit.carrier === 'none') {
    parts.push('Без носителя');
  } else if (carrierIsSmersh(kit.carrier)) {
    parts.push('СМЕРШ АК');
  } else {
    if (kit.carrier === 'plate' || kit.carrier === 'plate_belt') parts.push('Плейт');
    if (kit.carrier === 'belt' || kit.carrier === 'plate_belt') {
      parts.push(beltLabel(kit.beltSlug));
    }
  }
  if (kit.headwear === 'panama') parts.push('Панама');
  if (kit.headwear === 'cap') parts.push('Кепка');
  if (kit.headwear === 'helmet') parts.push('Шлем');
  if (kit.gaiters) parts.push('Гамаши');
  parts.push(`Снаряжение «${GEAR_COLOR_LABEL[kit.gearColor ?? 'spektr']}»`);
  return parts.join(' · ');
}

export function FighterPanel() {
  const fighterTab = useKitStore((s) => s.fighterTab);
  const setFighterTab = useKitStore((s) => s.setFighterTab);
  const side = useKitStore((s) => s.side);
  const setSide = useKitStore((s) => s.setSide);
  const kit = useKitStore((s) => s.kit);
  const setGearColor = useKitStore((s) => s.setGearColor);
  const gearColor = (kit.gearColor ?? 'spektr') as GearColor;
  const summary = useMemo(() => summaryLine(kit), [kit]);
  const showGearColorNote = kit.carrier !== 'none' || kit.gaiters;

  return (
    <section className="panel fighter-panel hero-panel">
      <PresetPicker />

      <div className="seg-toggle primary-toggle" role="tablist">
        <button
          type="button"
          className={fighterTab === 'photo' ? 'is-active' : ''}
          onClick={() => setFighterTab('photo')}
        >
          Боец
        </button>
        <button
          type="button"
          className={fighterTab === 'schematic' ? 'is-active' : ''}
          onClick={() => setFighterTab('schematic')}
        >
          Схема PALS
        </button>
      </div>

      <p className="loadout-summary">{summary}</p>

      {fighterTab === 'photo' && (
        <>
          <div className="gear-color-block">
            <div className="gear-color-label">Цвет снаряжения</div>
            <div className="seg-toggle gear-color-toggle" role="tablist">
              <button
                type="button"
                className={gearColor === 'spektr' ? 'is-active' : ''}
                onClick={() => setGearColor('spektr')}
              >
                Спектр
              </button>
              <button
                type="button"
                className={gearColor === 'olive' ? 'is-active' : ''}
                onClick={() => setGearColor('olive')}
              >
                Олива
              </button>
            </div>
            {showGearColorNote && (
              <p className="muted tiny gear-color-hint">
                {gearColor === 'spektr'
                  ? 'Основной камуфляж команды ССО «Спектр»'
                  : 'Резерв устава: «Олива» при перебоях со «Спектром»'}
              </p>
            )}
          </div>

          <div className="seg-toggle side-toggle compact">
            <button
              type="button"
              className={side === 'front' ? 'is-active' : ''}
              onClick={() => setSide('front')}
            >
              Спереди
            </button>
            <button
              type="button"
              className={side === 'back' ? 'is-active' : ''}
              onClick={() => setSide('back')}
            >
              Со спины
            </button>
          </div>
          <FighterCompositor />
        </>
      )}

      {fighterTab === 'schematic' && <MolleSchematic />}
    </section>
  );
}
