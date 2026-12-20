export type ThemeMode = 'light' | 'dark';

export type BranchId = 'ekb' | 'omsk' | 'chel';

export type UniformBase = 'partizan' | 'combat_shirt' | 'combat_jacket';

export type HeadwearKind = 'panama' | 'cap' | 'helmet' | 'none';

export type CarrierKind = 'none' | 'smersh' | 'plate' | 'belt' | 'plate_belt';

export type ViewSide = 'front' | 'back';

export type FighterTab = 'photo' | 'schematic';

/** SSO gear color for studio renders + shopping note */
export type GearColor = 'spektr' | 'olive';

export type MolleZoneId =
  | 'chest_top'
  | 'chest_front'
  | 'cummerbund_l'
  | 'cummerbund_r'
  | 'belt_l'
  | 'belt_r'
  | 'back_top'
  | 'back_low'
  | 'belt_back';

export type PresetId =
  | 'forest_classic'
  | 'cqb_full'
  | 'cqb_light'
  | 'from_scratch'
  | 'custom';

export interface CatalogColor {
  code: string;
  name: string;
  material?: string;
  price_rub_min?: number;
  price_rub_max?: number;
}

export interface CatalogItem {
  source: string;
  slot: string;
  slug: string;
  url: string;
  http_status: number;
  title: string;
  color_ref?: string;
  color_selected?: CatalogColor;
  colors_available?: CatalogColor[];
  price_rub: number;
  photo_urls?: string[];
  group?: string;
}

export interface PouchMetaEntry {
  col: number;
  row: number;
  aspect: number;
}

export type PouchMeta = Record<string, PouchMetaEntry>;

export type MolleLoadout = Partial<Record<MolleZoneId, string | null>>;

/** Cell-accurate placement on a physical MOLLE/PALS panel */
export interface CellPlacement {
  id: string;
  panelId: string;
  startCol: number;
  slug: string;
  molleCols: number;
  molleRows: number;
  locked?: boolean;
}

export interface KitSelection {
  branchId: BranchId;
  presetId: PresetId;
  uniform: UniformBase;
  headwear: HeadwearKind;
  carrier: CarrierKind;
  plateSlug: string | null;
  beltSlug: string | null;
  gaiters: boolean;
  gogglesSlug: string | null;
  glovesSlug: string | null;
  bootsSlug: string | null;
  radioSlug: string | null;
  headsetSlug: string | null;
  pttSlug: string | null;
  /** ССО «Спектр» (default) or «Олива» fallback */
  gearColor: GearColor;
  /** @deprecated legacy zone map — kept for migration */
  molle: MolleLoadout;
  /** Real MOLLE cell placements */
  placements: CellPlacement[];
  owned: Record<string, boolean>;
}

export interface ShoppingRow {
  slug: string;
  title: string;
  slot: string;
  price: number;
  url: string;
  owned: boolean;
  qty: number;
  note?: string;
}
