import { useEffect, useMemo, useRef, useState } from 'react';
import { formatPrice, mollePlaceable } from '../data/catalog';
import {
  SYSTEM_META,
  availableSystems,
  canPlace,
  freeRuns,
  getPanel,
  occupiedCount,
  panelOccupancy,
  panelsForSystem,
  type MollePanelDef,
  type MolleSystemId,
} from '../data/molleSystems';
import {
  defaultFootprint,
  getFootprint,
  gridLabel,
} from '../data/pouchSizing';
import { useKitStore } from '../store/useKitStore';
import type { CatalogItem, CellPlacement, ViewSide } from '../types';

/** Unified physical PALS cell size — never squish. */
export const PALS_CELL_W = 36;
export const PALS_CELL_H = 30;

function pouchLabel(
  slug: string,
  molleCols: number,
  catalog: CatalogItem[],
  lockedLabel?: string,
): string {
  if (lockedLabel) {
    return lockedLabel.length > 12 ? lockedLabel.slice(0, 11) + '…' : lockedLabel;
  }
  const fp = getFootprint(slug);
  if (fp) return gridLabel(fp, molleCols);
  if (slug === 'smersh-ak') return 'СМЕРШ';
  const item = catalog.find((c) => c.slug === slug);
  return (item?.title ?? slug).slice(0, 8);
}

function PalsPanelGrid({
  panel,
  placements,
  catalog,
  selected,
  onSelect,
  onRemove,
  showZoneLabels,
}: {
  panel: MollePanelDef;
  placements: CellPlacement[];
  catalog: CatalogItem[];
  selected: { panelId: string; startCol: number } | null;
  onSelect: (panelId: string, col: number) => void;
  onRemove: (id: string) => void;
  showZoneLabels?: boolean;
}) {
  const mine = placements.filter((p) => p.panelId === panel.id);
  const { used, free } = occupiedCount(panel, placements);
  const gridW = panel.cols * PALS_CELL_W;
  const gridH = panel.rows * PALS_CELL_H;

  return (
    <div
      className={
        'pals-panel-card' +
        (panel.factoryLocked ? ' is-locked' : '') +
        (selected?.panelId === panel.id ? ' is-selected' : '')
      }
    >
      <div className="pals-panel-head">
        <div>
          <div className="pals-panel-title">{panel.label}</div>
          <div className="pals-panel-sub">{panel.subtitle}</div>
        </div>
        <div className="pals-occ">
          {used} / {panel.cols} яч. · {free} своб.
        </div>
      </div>

      {showZoneLabels && panel.system === 'belt' && (
        <div className="belt-zones">
          <span>ЛЕВ. БОК · 1–6</span>
          <span>СПИНА · 7–12</span>
          <span>ПРАВ. БОК · 13–18</span>
        </div>
      )}

      <div className="pals-grid-scroll">
        <div
          className="pals-fixed-grid"
          style={{
            width: gridW,
            height: gridH,
            gridTemplateColumns: `repeat(${panel.cols}, ${PALS_CELL_W}px)`,
            gridTemplateRows: `repeat(${panel.rows}, ${PALS_CELL_H}px)`,
          }}
        >
          {Array.from({ length: panel.rows * panel.cols }).map((_, i) => {
            const col = i % panel.cols;
            const row = Math.floor(i / panel.cols);
            const occupied = mine.some(
              (p) => col >= p.startCol && col < p.startCol + p.molleCols,
            );
            const isSel =
              selected?.panelId === panel.id &&
              selected.startCol === col &&
              !occupied &&
              !panel.factoryLocked;
            return (
              <button
                key={`${row}-${col}`}
                type="button"
                className={
                  'pals-fixed-cell' +
                  (occupied ? ' is-occ' : '') +
                  (isSel ? ' is-sel' : '') +
                  (!occupied && !panel.factoryLocked ? ' is-empty' : '')
                }
                disabled={panel.factoryLocked || occupied}
                onClick={() => {
                  if (panel.factoryLocked || occupied) return;
                  onSelect(panel.id, col);
                }}
                aria-label={`Ячейка ${col + 1}`}
              >
                {!occupied && !panel.factoryLocked && row === 0 ? (
                  <span className="pals-plus">+</span>
                ) : null}
              </button>
            );
          })}

          {mine.map((p) => {
            const fp = getFootprint(p.slug);
            const label = p.locked
              ? pouchLabel(p.slug, p.molleCols, catalog, panel.factoryLabel)
              : p.molleCols <= 1 && fp
                ? fp.code
                : pouchLabel(p.slug, p.molleCols, catalog);
            const item = catalog.find((c) => c.slug === p.slug);
            return (
              <button
                key={p.id}
                type="button"
                className={'pals-fixed-pouch' + (p.locked ? ' is-locked' : '')}
                style={{
                  gridColumn: `${p.startCol + 1} / span ${p.molleCols}`,
                  gridRow: `1 / span ${Math.min(p.molleRows, panel.rows)}`,
                }}
                title={`${item?.title ?? p.slug} · ${p.molleCols} яч.`}
                onClick={() => {
                  if (!p.locked) onRemove(p.id);
                }}
              >
                <span className="pals-fixed-pouch-name">{label}</span>
                <span className="pals-fixed-pouch-meta">{p.molleCols} яч.</span>
              </button>
            );
          })}
        </div>
        {panel.system === 'belt' && (
          <div
            className="pals-belt-nums"
            style={{
              width: gridW,
              gridTemplateColumns: `repeat(${panel.cols}, ${PALS_CELL_W}px)`,
            }}
          >
            {Array.from({ length: panel.cols }).map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
        )}
      </div>

      {!panel.factoryLocked && free > 0 && (
        <button
          type="button"
          className="btn ghost pals-add"
          onClick={() => {
            const start =
              freeRuns(panelOccupancy(panel, placements)).find((r) => r.length >= 1)
                ?.start ?? 0;
            onSelect(panel.id, start);
          }}
        >
          + Добавить на панель
        </button>
      )}
      {panel.factoryLocked && panel.factoryLabel && (
        <div className="pals-factory-note">Заводской блок: {panel.factoryLabel}</div>
      )}
    </div>
  );
}

function PlateLayout({
  side,
  panels,
  placements,
  catalog,
  selected,
  onSelect,
  onRemove,
}: {
  side: ViewSide;
  panels: MollePanelDef[];
  placements: CellPlacement[];
  catalog: CatalogItem[];
  selected: { panelId: string; startCol: number } | null;
  onSelect: (panelId: string, col: number) => void;
  onRemove: (id: string) => void;
}) {
  const byId = (id: string) => panels.find((p) => p.id === id)!;
  const front = side === 'front';

  if (!front) {
    return (
      <div className="plate-layout">
        <div className="blueprint-title">Плитник ССО · Со спины</div>
        <div className="plate-back-wrap">
          <PalsPanelGrid
            panel={byId('plate_back')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="plate-layout">
      <div className="blueprint-title">Плитник ССО · Спереди (Панцирь / Легат)</div>
      <div className="plate-front-board">
        <div className="plate-straps" aria-hidden>
          <span />
          <span />
        </div>
        <div className="plate-chest-stack">
          <PalsPanelGrid
            panel={byId('plate_chest_top')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
          <PalsPanelGrid
            panel={byId('plate_chest_main')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </div>
        <div className="plate-cumb-row">
          <PalsPanelGrid
            panel={byId('plate_cumb_l')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
          <PalsPanelGrid
            panel={byId('plate_cumb_r')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </div>
      </div>
    </div>
  );
}

function BeltLayout({
  panel,
  placements,
  catalog,
  selected,
  onSelect,
  onRemove,
}: {
  panel: MollePanelDef;
  placements: CellPlacement[];
  catalog: CatalogItem[];
  selected: { panelId: string; startCol: number } | null;
  onSelect: (panelId: string, col: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="belt-layout">
      <div className="blueprint-title">Пояс «Воин» ССО · развёртка</div>
      <div className="belt-board">
        <div className="belt-buckle-end" aria-hidden>
          <span>пряжка</span>
          <strong>Л</strong>
        </div>
        <div className="belt-strip-scroll">
          <PalsPanelGrid
            panel={panel}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
            showZoneLabels
          />
        </div>
        <div className="belt-buckle-end" aria-hidden>
          <span>пряжка</span>
          <strong>П</strong>
        </div>
      </div>
    </div>
  );
}

function SmershLayout({
  panels,
  placements,
  catalog,
  selected,
  onSelect,
  onRemove,
}: {
  panels: MollePanelDef[];
  placements: CellPlacement[];
  catalog: CatalogItem[];
  selected: { panelId: string; startCol: number } | null;
  onSelect: (panelId: string, col: number) => void;
  onRemove: (id: string) => void;
}) {
  const byId = (id: string) => panels.find((p) => p.id === id)!;
  return (
    <div className="smersh-layout">
      <div className="blueprint-title">РПС СМЕРШ АК ССО</div>
      <div className="smersh-board">
        <div className="smersh-straps">
          <PalsPanelGrid
            panel={byId('smersh_strap_l')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
          <PalsPanelGrid
            panel={byId('smersh_strap_r')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </div>
        <div className="smersh-blocks">
          <PalsPanelGrid
            panel={byId('smersh_left')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
          <div className="smersh-mid">
            <PalsPanelGrid
              panel={byId('smersh_free_l')}
              placements={placements}
              catalog={catalog}
              selected={selected}
              onSelect={onSelect}
              onRemove={onRemove}
            />
            <PalsPanelGrid
              panel={byId('smersh_free_r')}
              placements={placements}
              catalog={catalog}
              selected={selected}
              onSelect={onSelect}
              onRemove={onRemove}
            />
            <PalsPanelGrid
              panel={byId('smersh_back')}
              placements={placements}
              catalog={catalog}
              selected={selected}
              onSelect={onSelect}
              onRemove={onRemove}
            />
          </div>
          <PalsPanelGrid
            panel={byId('smersh_right')}
            placements={placements}
            catalog={catalog}
            selected={selected}
            onSelect={onSelect}
            onRemove={onRemove}
          />
        </div>
      </div>
    </div>
  );
}

function PouchDrawer({
  panel,
  startCol,
  catalog,
  placements,
  onPlace,
  onClose,
}: {
  panel: MollePanelDef;
  startCol: number;
  catalog: CatalogItem[];
  placements: CellPlacement[];
  onPlace: (slug: string) => void;
  onClose: () => void;
}) {
  const [showNoFit, setShowNoFit] = useState(false);
  const occ = panelOccupancy(panel, placements);
  const run =
    freeRuns(occ).find(
      (r) => r.start <= startCol && startCol < r.start + r.length,
    ) ?? { start: startCol, length: occ[startCol] ? 0 : 1 };
  const freeHere = run.length - (startCol - run.start);

  const rows = useMemo(() => {
    return mollePlaceable(catalog)
      .map((item) => {
        const fp = getFootprint(item.slug) ?? defaultFootprint(item.slot);
        const zoneOk = (fp.zones as string[]).includes(panel.zone);
        const check = canPlace(
          panel,
          placements,
          startCol,
          fp.molleCols,
          fp.molleRows,
        );
        const ok = zoneOk && check.ok;
        const reason = !zoneOk
          ? 'Несовместимая зона'
          : !check.ok
            ? check.reason
            : undefined;
        return { item, fp, ok, reason };
      })
      .sort(
        (a, b) =>
          Number(b.ok) - Number(a.ok) || a.fp.molleCols - b.fp.molleCols,
      );
  }, [catalog, panel, placements, startCol]);

  const fitting = rows.filter((r) => r.ok);
  const notFitting = rows.filter((r) => !r.ok);
  const visible = showNoFit ? rows : fitting;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="pouch-drawer-backdrop" onClick={onClose} role="presentation">
      <div
        className="pouch-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Выбор подсумка"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pouch-drawer-head">
          <div>
            <h4>
              {panel.label} · ячейки {startCol + 1}
              {freeHere > 1 ? `–${startCol + freeHere}` : ''}
            </h4>
            <p className="muted tiny">
              Свободно {freeHere} яч. подряд · выберите подсумок, который
              поместится
            </p>
          </div>
          <button type="button" className="chip" onClick={onClose}>
            Закрыть
          </button>
        </div>

        {fitting.length === 0 && (
          <p className="muted">
            Нет подсумков, которые помещаются сюда ({freeHere} яч. свободно).
          </p>
        )}

        <div className="pouch-drawer-list">
          {visible.map(({ item, fp, ok, reason }) => (
            <div
              key={item.slug}
              className={'pouch-drawer-row' + (ok ? ' is-fit' : ' is-nofit')}
            >
              <div className="pouch-drawer-info">
                <strong>
                  {fp.shortName}
                  {ok ? (
                    <span className="fit-pill">
                      Помещается ({fp.molleCols} яч.)
                    </span>
                  ) : (
                    <span className="width-badge">{fp.molleCols} яч.</span>
                  )}
                </strong>
                <span className="muted tiny">{item.title}</span>
                <span className="mono">{formatPrice(item.price_rub)}</span>
                {!ok && reason && <span className="fit-reason">{reason}</span>}
              </div>
              {ok && (
                <button
                  type="button"
                  className="btn primary place-btn"
                  onClick={() => onPlace(item.slug)}
                >
                  Поставить
                </button>
              )}
            </div>
          ))}
        </div>

        {notFitting.length > 0 && (
          <button
            type="button"
            className="chip drawer-toggle"
            onClick={() => setShowNoFit((v) => !v)}
          >
            {showNoFit
              ? 'Скрыть не помещающиеся'
              : `Показать не помещающиеся (${notFitting.length})`}
          </button>
        )}
      </div>
    </div>
  );
}

export function MolleSchematic() {
  const kit = useKitStore((s) => s.kit);
  const catalog = useKitStore((s) => s.catalog);
  const molleSystem = useKitStore((s) => s.molleSystem);
  const setMolleSystem = useKitStore((s) => s.setMolleSystem);
  const selectedPanelId = useKitStore((s) => s.selectedPanelId);
  const selectedStartCol = useKitStore((s) => s.selectedStartCol);
  const selectCell = useKitStore((s) => s.selectCell);
  const placePouchOnCell = useKitStore((s) => s.placePouchOnCell);
  const removePlacement = useKitStore((s) => s.removePlacement);
  const clearMolle = useKitStore((s) => s.clearMolle);
  const copyLayoutForCommander = useKitStore((s) => s.copyLayoutForCommander);
  const switchToMolleSystem = useKitStore((s) => s.switchToMolleSystem);
  const side = useKitStore((s) => s.side);
  const setSide = useKitStore((s) => s.setSide);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyLayout = () => {
    copyLayoutForCommander();
    setCopyFeedback(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopyFeedback(false);
      copyTimerRef.current = null;
    }, 2500);
  };

  const systems = useMemo(
    () => availableSystems(kit.carrier),
    [kit.carrier],
  );

  useEffect(() => {
    if (systems.length === 0) {
      if (molleSystem) setMolleSystem(null);
      return;
    }
    if (!molleSystem || !systems.includes(molleSystem)) {
      setMolleSystem(systems[0]);
    }
  }, [systems, molleSystem, setMolleSystem]);

  const activeSystem: MolleSystemId | null =
    molleSystem && systems.includes(molleSystem)
      ? molleSystem
      : (systems[0] ?? null);

  const panels = activeSystem ? panelsForSystem(activeSystem) : [];
  const selectedPanel = selectedPanelId ? getPanel(selectedPanelId) : undefined;
  const drawerOpen =
    !!selectedPanel &&
    selectedStartCol != null &&
    !selectedPanel.factoryLocked;

  const selected =
    selectedPanelId && selectedStartCol != null
      ? { panelId: selectedPanelId, startCol: selectedStartCol }
      : null;

  const closeDrawer = () => selectCell('', -1);

  if (systems.length === 0) {
    return (
      <div className="schematic notice-card">
        <span className="notice-badge">Нет носителя</span>
        <h3>Выберите плитник, пояс или СМЕРШ</h3>
        <p className="muted">
          Схема PALS появляется для конкретной системы из комплекта.
        </p>
      </div>
    );
  }

  return (
    <div className="schematic pals-config">
      <div className="schematic-head">
        <div>
          <h3>Конфигуратор MOLLE / PALS</h3>
          <p className="muted tiny">
            Единый размер ячейки {PALS_CELL_W}×{PALS_CELL_H}px · без сжатия
          </p>
        </div>
        <div className="schematic-actions">
          <button type="button" className="chip" onClick={() => clearMolle()}>
            Очистить
          </button>
          <button
            type="button"
            className={'chip' + (copyFeedback ? ' is-copied' : '')}
            onClick={handleCopyLayout}
          >
            {copyFeedback ? 'Скопировано ✓' : 'Скопировать раскладку'}
          </button>
        </div>
      </div>

      {copyFeedback && (
        <div className="copy-toast" role="status" aria-live="polite">
          Раскладка скопирована — можно вставить в чат командиру
        </div>
      )}

      <div className="system-tabs" role="tablist">
        {systems.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeSystem === id}
            className={'system-tab' + (activeSystem === id ? ' is-active' : '')}
            onClick={() => {
              setMolleSystem(id);
              closeDrawer();
            }}
          >
            {SYSTEM_META[id].short}
          </button>
        ))}
      </div>

      {activeSystem && (
        <div className="system-title">
          {SYSTEM_META[activeSystem].title}
          {activeSystem === 'smersh' && (
            <button
              type="button"
              className="btn ghost tiny-btn"
              onClick={() => switchToMolleSystem()}
            >
              Перейти на MOLLE-систему
            </button>
          )}
        </div>
      )}

      <p className="pals-guide">
        Нажми на любую свободную ячейку — откроется список подсумков, которые
        физически поместятся в это место
      </p>

      {activeSystem === 'plate' && (
        <div className="seg-toggle side-toggle compact sil-side">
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
      )}

      {activeSystem === 'plate' && (
        <PlateLayout
          side={side}
          panels={panels}
          placements={kit.placements}
          catalog={catalog}
          selected={selected}
          onSelect={(id, col) => selectCell(id, col)}
          onRemove={removePlacement}
        />
      )}

      {activeSystem === 'belt' && panels[0] && (
        <BeltLayout
          panel={panels[0]}
          placements={kit.placements}
          catalog={catalog}
          selected={selected}
          onSelect={(id, col) => selectCell(id, col)}
          onRemove={removePlacement}
        />
      )}

      {activeSystem === 'smersh' && (
        <SmershLayout
          panels={panels}
          placements={kit.placements}
          catalog={catalog}
          selected={selected}
          onSelect={(id, col) => selectCell(id, col)}
          onRemove={removePlacement}
        />
      )}

      {drawerOpen && selectedPanel && selectedStartCol != null && (
        <PouchDrawer
          panel={selectedPanel}
          startCol={selectedStartCol}
          catalog={catalog}
          placements={kit.placements}
          onPlace={(slug) => {
            placePouchOnCell(slug);
            closeDrawer();
          }}
          onClose={closeDrawer}
        />
      )}
    </div>
  );
}
