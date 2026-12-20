import { assetUrl } from '../lib/assetUrl';
import type { CatalogItem, PouchMeta, ShoppingRow } from '../types';
import type { KitSelection } from '../types';
import { carrierIsSmersh } from './molleZones';
import { GEAR_COLOR_LABEL } from './studioRenders';

let catalogCache: CatalogItem[] | null = null;
let pouchMetaCache: PouchMeta | null = null;

export async function loadCatalog(): Promise<CatalogItem[]> {
  if (catalogCache) return catalogCache;
  const res = await fetch(assetUrl('data/sso_catalog.json'));
  const data = (await res.json()) as { items: CatalogItem[] };
  catalogCache = data.items;
  return catalogCache;
}

export async function loadPouchMeta(): Promise<PouchMeta> {
  if (pouchMetaCache) return pouchMetaCache;
  const res = await fetch(assetUrl('data/pouch_meta.json'));
  pouchMetaCache = (await res.json()) as PouchMeta;
  return pouchMetaCache;
}

export function bySlot(items: CatalogItem[], slot: string): CatalogItem[] {
  return items.filter((i) => i.slot === slot);
}

export function bySlug(
  items: CatalogItem[],
  slug: string | null | undefined,
): CatalogItem | undefined {
  if (!slug) return undefined;
  return items.find((i) => i.slug === slug);
}

export function formatPrice(rub: number): string {
  return new Intl.NumberFormat('ru-RU').format(rub) + ' ₽';
}

/** Slugs that can be placed on MOLLE zones (pouches, holsters, packs, hydration carrier). */
export const MOLLE_PLACEABLE_SLOTS = new Set([
  'pouch_ak_open',
  'pouch_ak_closed',
  'pouch_admin',
  'pouch_med',
  'pouch_utility',
  'pouch_grenade',
  'pouch_dump',
  'pouch_buttpack',
  'pouch_combo',
  'pouch_pkm',
  'holster',
  'hydration_carrier',
  'backpack',
]);

export function mollePlaceable(items: CatalogItem[]): CatalogItem[] {
  return items.filter((i) => MOLLE_PLACEABLE_SLOTS.has(i.slot));
}

export function buildShoppingList(
  items: CatalogItem[],
  kit: KitSelection,
): ShoppingRow[] {
  const rows: ShoppingRow[] = [];
  /** Base gear slots: keep a single row at qty 1 (dedupe by slug). */
  const push = (slug: string | null | undefined, note?: string) => {
    if (!slug) return;
    const item = bySlug(items, slug);
    if (!item) return;
    if (rows.some((r) => r.slug === slug)) return;
    rows.push({
      slug: item.slug,
      title: item.title,
      slot: item.slot,
      price: item.price_rub,
      url: item.url,
      owned: !!kit.owned[item.slug],
      qty: 1,
      note,
    });
  };
  /** MOLLE placements: identical pouches stack via qty. */
  const pushPlacement = (slug: string, note?: string) => {
    const existing = rows.find((r) => r.slug === slug);
    if (existing) {
      existing.qty += 1;
      return;
    }
    push(slug, note);
  };

  // Priority: goggles first, then uniform
  push(kit.gogglesSlug, 'Защитные очки · обязательный отстрел');

  if (kit.uniform === 'partizan') push('kostyum-partizan', 'Форма команды');
  if (kit.uniform === 'combat_shirt') {
    push('rubashka-kombat-tip-3', 'Форма команды');
    push('bryuki-kombat-pro-x');
  }
  if (kit.uniform === 'combat_jacket') {
    push('kurtka-kombat-pro', 'Форма команды');
    push('bryuki-kombat-pro-x');
  }

  if (kit.headwear === 'panama') push('panama-partizan');
  if (kit.headwear === 'cap') push('beysbolka-kontraktor');
  if (kit.headwear === 'helmet') push('helmet-wosport-fast-od');

  const gearNote = `Цвет снаряжения: «${GEAR_COLOR_LABEL[kit.gearColor ?? 'spektr']}»`;

  if (carrierIsSmersh(kit.carrier)) {
    push('smersh-ak', `РПС СМЕРШ АК · штатные блоки · ${gearNote}`);
  } else {
    push(kit.plateSlug, gearNote);
    push(kit.beltSlug, gearNote);
  }

  if (kit.gaiters) push('gamashi');
  push(kit.glovesSlug);
  push(kit.bootsSlug);
  push(kit.radioSlug);
  push(kit.headsetSlug);
  push(kit.pttSlug);

  // Cell-accurate placements (skip locked factory SMERSH slug duplicates)
  for (const p of kit.placements ?? []) {
    if (p.locked && p.slug === 'smersh-ak') continue;
    pushPlacement(p.slug, `${p.molleCols} яч. MOLLE`);
  }

  const hasHydrationCarrier = (kit.placements ?? []).some(
    (p) => p.slug === 'chekhol-dlya-pitevoy-sistemy-molle',
  );
  if (hasHydrationCarrier) {
    push('pitevaya-sistema-source-wxp-3l');
    push('adapter-source-uta');
  }

  return rows;
}

export function shoppingTotal(rows: ShoppingRow[], onlyMissing = true): number {
  return rows
    .filter((r) => (onlyMissing ? !r.owned : true))
    .reduce((s, r) => s + r.price * r.qty, 0);
}

export const SLOT_LABELS: Record<string, string> = {
  uniform_suit: 'Костюм',
  uniform_top: 'Верх',
  uniform_bottom: 'Низ',
  headwear: 'Головной убор',
  helmet: 'Шлем',
  goggles_closed: 'Очки (закрытые)',
  goggles_open: 'Очки (открытые)',
  goggles_mesh: 'Очки (сетка)',
  plate_carrier: 'Плитник',
  belt: 'Пояс',
  rig_set: 'РПС',
  harness: 'Лямки',
  gaiters: 'Гамаши',
  gloves: 'Перчатки',
  boots_combat: 'Ботинки боевые',
  boots_trekking: 'Треккинговые',
  radio: 'Рация',
  headset: 'Гарнитура',
  headset_active: 'Активные наушники',
  headset_single: 'Наушник',
  ptt: 'Тангента',
  pouch_ak_open: 'Подсумок АК (открытый)',
  pouch_ak_closed: 'Подсумок АК (закрытый)',
  pouch_admin: 'Административный',
  pouch_med: 'Аптечка',
  pouch_utility: 'Утилитарный',
  pouch_grenade: 'Граната',
  pouch_dump: 'Сброс магазинов',
  pouch_buttpack: 'Сухарная сумка',
  pouch_combo: 'Комбо',
  pouch_pkm: 'ПКМ',
  holster: 'Кобура',
  backpack: 'Рюкзак',
  hydration_carrier: 'Чехол гидратора',
  hydration_bladder: 'Гидратор',
  hydration_adapter: 'Адаптер UTA',
};
