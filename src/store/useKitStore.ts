import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  BranchId,
  CarrierKind,
  CatalogItem,
  CellPlacement,
  FighterTab,
  GearColor,
  HeadwearKind,
  KitSelection,
  MolleZoneId,
  PouchMeta,
  PresetId,
  ThemeMode,
  UniformBase,
  ViewSide,
} from '../types';
import {
  applyPreset,
  DEFAULT_BOOTS,
  DEFAULT_GLOVES,
  DEFAULT_GOGGLES,
  getPreset,
  PRESETS,
} from '../data/presets';
import { carrierIsSmersh } from '../data/molleZones';
import { VK_COMMANDER } from '../data/branches';
import {
  availableSystems,
  canPlace,
  factorySmershPlacements,
  firstFit,
  getPanel,
  newPlacementId,
  type MolleSystemId,
} from '../data/molleSystems';
import { defaultFootprint, getFootprint } from '../data/pouchSizing';

function emptyKit(): KitSelection {
  const forest = PRESETS[0];
  return {
    branchId: 'ekb',
    presetId: forest.id,
    uniform: forest.uniform,
    headwear: forest.headwear,
    carrier: forest.carrier,
    plateSlug: forest.plateSlug,
    beltSlug: forest.beltSlug,
    gaiters: false,
    gogglesSlug: DEFAULT_GOGGLES,
    glovesSlug: DEFAULT_GLOVES,
    bootsSlug: DEFAULT_BOOTS,
    radioSlug: null,
    headsetSlug: null,
    pttSlug: null,
    gearColor: 'spektr',
    molle: {},
    placements: forest.placements.map((p) => ({ ...p })),
    owned: {},
  };
}

interface KitState {
  theme: ThemeMode;
  side: ViewSide;
  fighterTab: FighterTab;
  selectedZone: MolleZoneId | null;
  molleSystem: MolleSystemId | null;
  selectedPanelId: string | null;
  selectedStartCol: number | null;
  kit: KitSelection;
  catalog: CatalogItem[];
  pouchMeta: PouchMeta;
  ready: boolean;

  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setSide: (s: ViewSide) => void;
  setFighterTab: (t: FighterTab) => void;
  setBranch: (id: BranchId) => void;
  applyPresetId: (id: PresetId) => void;
  setUniform: (u: UniformBase) => void;
  setHeadwear: (h: HeadwearKind) => void;
  setCarrier: (c: CarrierKind) => void;
  setPlateSlug: (slug: string | null) => void;
  setBeltSlug: (slug: string | null) => void;
  setGaiters: (on: boolean) => void;
  setGoggles: (slug: string | null) => void;
  setGloves: (slug: string | null) => void;
  setBoots: (slug: string | null) => void;
  setRadio: (slug: string | null) => void;
  setHeadset: (slug: string | null) => void;
  setPtt: (slug: string | null) => void;
  setGearColor: (c: GearColor) => void;
  setSelectedZone: (z: MolleZoneId | null) => void;
  setMolleSystem: (s: MolleSystemId | null) => void;
  selectCell: (panelId: string, startCol: number) => void;
  placePouchOnCell: (slug: string) => void;
  removePlacement: (id: string) => void;
  clearMolle: () => void;
  /** @deprecated */
  placePouch: (zone: MolleZoneId, slug: string | null) => void;
  swapZones: (a: MolleZoneId, b: MolleZoneId) => void;
  toggleOwned: (slug: string) => void;
  setCatalog: (items: CatalogItem[], meta: PouchMeta) => void;
  copyLayoutForCommander: () => string;
  switchToMolleSystem: () => void;
}

export const useKitStore = create<KitState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      side: 'front',
      fighterTab: 'photo',
      selectedZone: null,
      molleSystem: null,
      selectedPanelId: null,
      selectedStartCol: null,
      kit: emptyKit(),
      catalog: [],
      pouchMeta: {},
      ready: false,

      setTheme: (theme) => {
        set({ theme });
        document.documentElement.dataset.theme = theme;
      },
      toggleTheme: () => {
        const theme = get().theme === 'dark' ? 'light' : 'dark';
        get().setTheme(theme);
      },
      setSide: (side) => set({ side }),
      setFighterTab: (fighterTab) => set({ fighterTab }),
      setBranch: (branchId) => set({ kit: { ...get().kit, branchId } }),

      applyPresetId: (id) => {
        const preset = getPreset(id);
        if (!preset) return;
        const kit = applyPreset(get().kit, preset);
        const systems = availableSystems(kit.carrier);
        set({
          kit,
          selectedZone: null,
          selectedPanelId: null,
          selectedStartCol: null,
          molleSystem: systems[0] ?? null,
          fighterTab: 'photo',
          side: 'front',
        });
      },

      setUniform: (uniform) =>
        set({ kit: { ...get().kit, uniform, presetId: 'custom' } }),
      setHeadwear: (headwear) =>
        set({ kit: { ...get().kit, headwear, presetId: 'custom' } }),

      setCarrier: (carrier) => {
        const kit = { ...get().kit, carrier, presetId: 'custom' as PresetId };
        if (carrierIsSmersh(carrier)) {
          kit.molle = {};
          kit.placements = factorySmershPlacements();
          kit.plateSlug = null;
          kit.beltSlug = null;
        } else if (carrier === 'none') {
          kit.molle = {};
          kit.placements = [];
          kit.plateSlug = null;
          kit.beltSlug = null;
        } else {
          // Drop placements for systems no longer available
          const systems = new Set(availableSystems(carrier));
          kit.placements = kit.placements.filter((p) => {
            const panel = getPanel(p.panelId);
            return panel && systems.has(panel.system) && !p.locked;
          });
          if (carrier === 'plate') {
            kit.beltSlug = null;
            kit.plateSlug = kit.plateSlug ?? 'pantsir-pro-mod-2';
          } else if (carrier === 'belt') {
            kit.plateSlug = null;
            kit.beltSlug = kit.beltSlug ?? 'poyas-voin-molle-pro';
          } else if (carrier === 'plate_belt') {
            kit.plateSlug = kit.plateSlug ?? 'pantsir-pro-mod-2';
            kit.beltSlug = kit.beltSlug ?? 'poyas-voin-molle-pro';
          }
        }
        const systems = availableSystems(carrier);
        set({
          kit,
          selectedZone: null,
          selectedPanelId: null,
          selectedStartCol: null,
          molleSystem: systems[0] ?? null,
        });
      },

      setPlateSlug: (plateSlug) =>
        set({ kit: { ...get().kit, plateSlug, presetId: 'custom' } }),
      setBeltSlug: (beltSlug) =>
        set({ kit: { ...get().kit, beltSlug, presetId: 'custom' } }),
      setGaiters: (gaiters) =>
        set({ kit: { ...get().kit, gaiters, presetId: 'custom' } }),
      setGoggles: (gogglesSlug) => set({ kit: { ...get().kit, gogglesSlug } }),
      setGloves: (glovesSlug) => set({ kit: { ...get().kit, glovesSlug } }),
      setBoots: (bootsSlug) => set({ kit: { ...get().kit, bootsSlug } }),
      setRadio: (radioSlug) => set({ kit: { ...get().kit, radioSlug } }),
      setHeadset: (headsetSlug) => set({ kit: { ...get().kit, headsetSlug } }),
      setPtt: (pttSlug) => set({ kit: { ...get().kit, pttSlug } }),
      setGearColor: (gearColor) =>
        set({ kit: { ...get().kit, gearColor } }),

      setSelectedZone: (selectedZone) => set({ selectedZone }),
      setMolleSystem: (molleSystem) =>
        set({
          molleSystem,
          selectedPanelId: null,
          selectedStartCol: null,
        }),

      selectCell: (panelId, startCol) =>
        set({
          selectedPanelId: panelId || null,
          selectedStartCol: startCol >= 0 ? startCol : null,
        }),

      placePouchOnCell: (slug) => {
        const { kit, selectedPanelId, selectedStartCol, catalog } = get();
        if (selectedPanelId == null || selectedStartCol == null) return;
        const panel = getPanel(selectedPanelId);
        if (!panel || panel.factoryLocked) return;
        const item = catalog.find((c) => c.slug === slug);
        const fp =
          getFootprint(slug) ??
          defaultFootprint(item?.slot ?? 'pouch_utility');
        const check = canPlace(
          panel,
          kit.placements,
          selectedStartCol,
          fp.molleCols,
          fp.molleRows,
        );
        let start = selectedStartCol;
        if (!check.ok) {
          const fit = firstFit(panel, kit.placements, fp.molleCols, fp.molleRows);
          if (fit == null) return;
          start = fit;
        }
        const placement: CellPlacement = {
          id: newPlacementId(),
          panelId: selectedPanelId,
          startCol: start,
          slug,
          molleCols: fp.molleCols,
          molleRows: fp.molleRows,
        };
        set({
          kit: {
            ...kit,
            placements: [...kit.placements, placement],
            presetId: 'custom',
          },
          selectedPanelId: null,
          selectedStartCol: null,
        });
      },

      removePlacement: (id) => {
        const { kit } = get();
        const target = kit.placements.find((p) => p.id === id);
        if (target?.locked) return;
        set({
          kit: {
            ...kit,
            placements: kit.placements.filter((p) => p.id !== id),
            presetId: 'custom',
          },
        });
      },

      clearMolle: () => {
        const { kit } = get();
        const locked = kit.placements.filter((p) => p.locked);
        set({
          kit: {
            ...kit,
            placements: locked,
            molle: {},
            presetId: 'custom',
          },
          selectedPanelId: null,
          selectedStartCol: null,
        });
      },

      placePouch: () => {
        /* legacy no-op */
      },
      swapZones: () => {
        /* legacy no-op */
      },

      toggleOwned: (slug) => {
        const owned = { ...get().kit.owned, [slug]: !get().kit.owned[slug] };
        set({ kit: { ...get().kit, owned } });
        try {
          localStorage.setItem('black-rose-kit-owned-v1', JSON.stringify(owned));
        } catch {
          /* ignore */
        }
      },

      setCatalog: (catalog, pouchMeta) =>
        set({ catalog, pouchMeta, ready: true }),

      copyLayoutForCommander: () => {
        const { kit, catalog } = get();
        const colorLabel =
          kit.gearColor === 'olive' ? 'Олива' : 'Спектр';
        const lines: string[] = [
          'ФСК «Black Rose» — раскладка MOLLE',
          `Филиал: ${kit.branchId}`,
          `Пресет: ${kit.presetId}`,
          `Форма: ${kit.uniform}`,
          `Носитель: ${kit.carrier}`,
          `Цвет снаряжения: «${colorLabel}»`,
        ];
        for (const p of kit.placements) {
          const panel = getPanel(p.panelId);
          const item = catalog.find((c) => c.slug === p.slug);
          const lock = p.locked ? ' [заводской]' : '';
          lines.push(
            `  · ${panel?.label ?? p.panelId} @${p.startCol + 1}: ${item?.title ?? p.slug} (${p.molleCols} яч.)${lock}`,
          );
        }
        lines.push(`Связь с командиром: ${VK_COMMANDER}`);
        const text = lines.join('\n');
        void navigator.clipboard?.writeText(text);
        return text;
      },

      switchToMolleSystem: () => {
        get().applyPresetId('from_scratch');
        set({ fighterTab: 'schematic', molleSystem: 'plate' });
      },
    }),
    {
      name: 'black-rose-kit-v2',
      partialize: (s) => ({
        theme: s.theme,
        kit: s.kit,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<KitState> | undefined;
        const kit = {
          ...current.kit,
          ...(p?.kit ?? {}),
          gearColor: p?.kit?.gearColor ?? current.kit.gearColor ?? 'spektr',
          placements:
            p?.kit?.placements ??
            current.kit.placements ??
            factorySmershPlacements(),
        };
        return {
          ...current,
          ...p,
          kit,
        };
      },
    },
  ),
);
