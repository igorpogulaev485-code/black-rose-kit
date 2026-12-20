import { bySlot, formatPrice } from '../data/catalog';
import { carrierIsSmersh } from '../data/molleZones';
import { useKitStore } from '../store/useKitStore';
import type { CarrierKind, HeadwearKind, UniformBase } from '../types';

export type GearLayersSection = 'base' | 'details' | 'all';

function OptionGrid<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; title: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="gear-group">
      <h3>{label}</h3>
      <div className="option-grid">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={'option-card' + (value === o.id ? ' is-active' : '')}
            onClick={() => onChange(o.id)}
          >
            <strong>{o.title}</strong>
            {o.hint && <span>{o.hint}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

const SECTION_TITLE: Record<GearLayersSection, string> = {
  base: 'Базовые слои',
  details: 'Экипировка и детали',
  all: 'Слои снаряжения',
};

function BaseGearLayers() {
  const kit = useKitStore((s) => s.kit);
  const catalog = useKitStore((s) => s.catalog);
  const setUniform = useKitStore((s) => s.setUniform);
  const setHeadwear = useKitStore((s) => s.setHeadwear);
  const setCarrier = useKitStore((s) => s.setCarrier);
  const setPlateSlug = useKitStore((s) => s.setPlateSlug);
  const setBeltSlug = useKitStore((s) => s.setBeltSlug);

  const plates = bySlot(catalog, 'plate_carrier');
  const belts = bySlot(catalog, 'belt');
  const smersh = carrierIsSmersh(kit.carrier);

  return (
    <>
      <OptionGrid<UniformBase>
        label="Форма"
        value={kit.uniform}
        onChange={setUniform}
        options={[
          { id: 'partizan', title: 'Партизан', hint: 'Костюм ССО' },
          { id: 'combat_shirt', title: 'Комбат рубашка', hint: '+ брюки' },
          { id: 'combat_jacket', title: 'Комбат куртка', hint: '+ брюки' },
        ]}
      />

      <OptionGrid<CarrierKind>
        label="Носитель"
        value={kit.carrier}
        onChange={setCarrier}
        options={[
          { id: 'smersh', title: 'СМЕРШ АК', hint: 'Фикс. подсумки' },
          { id: 'plate_belt', title: 'Плейт + пояс', hint: 'PALS ячейки' },
          { id: 'plate', title: 'Только плейт', hint: 'Плитник PALS' },
          { id: 'belt', title: 'Только пояс', hint: '18 яч. Воин' },
          { id: 'none', title: 'Без носителя' },
        ]}
      />

      {!smersh && kit.carrier !== 'none' && kit.carrier !== 'belt' && (
        <div className="gear-group">
          <h3>Плейт-носитель ССО</h3>
          <div className="option-grid catalog-grid">
            {plates.map((p) => (
              <button
                key={p.slug}
                type="button"
                className={
                  'option-card' + (kit.plateSlug === p.slug ? ' is-active' : '')
                }
                onClick={() => setPlateSlug(p.slug)}
              >
                <strong>{p.title}</strong>
                <span>{formatPrice(p.price_rub)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!smersh && (kit.carrier === 'belt' || kit.carrier === 'plate_belt') && (
        <div className="gear-group">
          <h3>Пояс</h3>
          <div className="option-grid catalog-grid">
            {belts.map((p) => (
              <button
                key={p.slug}
                type="button"
                className={
                  'option-card' + (kit.beltSlug === p.slug ? ' is-active' : '')
                }
                onClick={() => setBeltSlug(p.slug)}
              >
                <strong>{p.title}</strong>
                <span>{formatPrice(p.price_rub)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <OptionGrid<HeadwearKind>
        label="Голова"
        value={kit.headwear}
        onChange={setHeadwear}
        options={[
          { id: 'panama', title: 'Панама' },
          { id: 'cap', title: 'Кепка' },
          { id: 'helmet', title: 'Ops Core FAST' },
          { id: 'none', title: 'Без' },
        ]}
      />
    </>
  );
}

function DetailGearLayers() {
  const kit = useKitStore((s) => s.kit);
  const catalog = useKitStore((s) => s.catalog);
  const setGaiters = useKitStore((s) => s.setGaiters);
  const setGoggles = useKitStore((s) => s.setGoggles);
  const setGloves = useKitStore((s) => s.setGloves);
  const setBoots = useKitStore((s) => s.setBoots);
  const toggleOwned = useKitStore((s) => s.toggleOwned);

  // 3 open + 3 closed (closed clear/smoke + mesh as closed-style)
  const goggles = [
    ...bySlot(catalog, 'goggles_open'),
    ...bySlot(catalog, 'goggles_closed'),
    ...bySlot(catalog, 'goggles_mesh'),
  ];
  const gloves = bySlot(catalog, 'gloves');
  const boots = [
    ...bySlot(catalog, 'boots_combat'),
    ...bySlot(catalog, 'boots_trekking'),
  ];
  const gaitersItem = catalog.find((i) => i.slug === 'gamashi');
  const gaitersHint = gaitersItem
    ? `Защита голени · ${formatPrice(gaitersItem.price_rub)}`
    : 'Защита голени · 3 400 ₽';

  return (
    <>
      <div className="gear-group">
        <h3>Гамаши</h3>
        <div className="option-grid">
          <button
            type="button"
            className={'option-card' + (!kit.gaiters ? ' is-active' : '')}
            onClick={() => setGaiters(false)}
          >
            <strong>Без гамаш</strong>
          </button>
          <button
            type="button"
            className={'option-card' + (kit.gaiters ? ' is-active' : '')}
            onClick={() => setGaiters(true)}
          >
            <strong>Гамаши ССО</strong>
            <span>{gaitersHint}</span>
          </button>
        </div>
      </div>

      <div className="gear-group">
        <h3>Очки (приоритет + отстрел)</h3>
        <div className="option-grid catalog-grid">
          {goggles.map((p) => (
            <div
              key={p.slug}
              className={
                'option-card' + (kit.gogglesSlug === p.slug ? ' is-active' : '')
              }
            >
              <button
                type="button"
                className="option-card-main"
                onClick={() => setGoggles(p.slug)}
              >
                <strong>{p.title}</strong>
                <span>{formatPrice(p.price_rub)}</span>
              </button>
              <label className="owned-check">
                <input
                  type="checkbox"
                  checked={!!kit.owned[p.slug]}
                  onChange={() => toggleOwned(p.slug)}
                />
                Уже есть
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="gear-group">
        <h3>Перчатки</h3>
        <div className="option-grid catalog-grid">
          {gloves.map((p) => (
            <button
              key={p.slug}
              type="button"
              className={
                'option-card' + (kit.glovesSlug === p.slug ? ' is-active' : '')
              }
              onClick={() => setGloves(p.slug)}
            >
              <strong>{p.title}</strong>
              <span>{formatPrice(p.price_rub)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="gear-group">
        <h3>Ботинки</h3>
        <div className="option-grid catalog-grid">
          {boots.map((p) => (
            <button
              key={p.slug}
              type="button"
              className={
                'option-card' + (kit.bootsSlug === p.slug ? ' is-active' : '')
              }
              onClick={() => setBoots(p.slug)}
            >
              <strong>{p.title}</strong>
              <span>{formatPrice(p.price_rub)}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function GearLayers({
  section = 'all',
}: {
  section?: GearLayersSection;
}) {
  const showBase = section === 'base' || section === 'all';
  const showDetails = section === 'details' || section === 'all';

  return (
    <section className={'panel gear-panel gear-panel--' + section}>
      <h2>{SECTION_TITLE[section]}</h2>
      {showBase && <BaseGearLayers />}
      {showDetails && <DetailGearLayers />}
    </section>
  );
}
