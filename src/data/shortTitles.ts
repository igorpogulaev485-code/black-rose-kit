/** Concise 1–2 line titles for option cards. Full catalog titles stay in ShoppingList. */
const SHORT_TITLES: Record<string, string> = {
  // Plate carriers
  'pantsir-pro-mod-2': 'Панцирь PRO mod. 2',
  'bronezhilet-strike': 'Strike',
  'raider-m': 'Raider M',
  'phoenix-2-0-m': 'Phoenix 2.0 M',
  'pantsir-3-2': 'Панцирь 3.2',
  fenix: 'Fenix',

  // Belts
  'poyas-voin-molle-pro': 'Пояс «Воин»',
  'poyas-pecheneg-molle': 'Пояс «Печенег»',

  // Goggles
  'ochki-pmx-g-4610st': 'PMX Recon · прозрачные',
  'ochki-pmx-g-4680s-smoke': 'PMX Recon · тёмные',
  'ochki-pmx-g-4630s-yellow': 'PMX Recon · жёлтые',
  'ochki-amparo-premium-dual': 'АМПАРО · двойная линза',
  'ochki-tactical-closed-smoke': 'Закрытые · тёмная линза',
  'ochki-pmx-gb27wmd-setka': 'PMX Hard · сетка',

  // Gloves
  'gloves-olive-knuckle': 'Тактические Olive',
  'gloves-force-time': 'Force Time Light',
  'gloves-mechanix-fastfit': 'Mechanix FastFit',

  // Boots
  'boots-combat-a66-mid': 'A66 Mid',
  'boots-combat-alment-aphelion': 'Alment Aphelion',
  'boots-combat-asolo-nuptse': 'Asolo Nuptse',
  'boots-bertsy-black': 'Берцы чёрные',
  'boots-bertsy-olive': 'Берцы олива',
  'boots-trek-a66-olive': 'A66 Trek Olive',
  'boots-trek-thb-torres': 'THB Torres',
  'boots-trek-dolomite-tofana': 'Dolomite Tofana',
};

export function shortTitle(slug: string, fallback: string): string {
  return SHORT_TITLES[slug] ?? fallback;
}

export function beltDisplayName(beltSlug: string | null | undefined): {
  title: string;
  short: string;
} {
  if (beltSlug === 'poyas-pecheneg-molle') {
    return { title: 'Пояс «Печенег» ССО', short: 'Пояс Печенег' };
  }
  return { title: 'Пояс «Воин» ССО', short: 'Пояс Воин' };
}
