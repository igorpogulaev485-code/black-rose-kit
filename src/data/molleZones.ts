import type { CarrierKind, MolleZoneId, ViewSide } from '../types';

export interface MolleZoneDef {
  id: MolleZoneId;
  label: string;
  side: ViewSide;
  /** Percent rect on 640×960 fighter stage */
  rect: { left: number; top: number; width: number; height: number };
  /** Suggested on-soldier pouch size (% of stage) */
  pouchSize: { width: number; height: number };
  requires: Array<'plate' | 'belt'>;
  defaultCapacity: number;
}

export const MOLLE_ZONES: MolleZoneDef[] = [
  {
    id: 'chest_top',
    label: 'Грудь · верх (админ)',
    side: 'front',
    rect: { left: 40, top: 20.5, width: 20, height: 6.5 },
    pouchSize: { width: 18, height: 5.5 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'chest_front',
    label: 'Грудь · низ (АК)',
    side: 'front',
    rect: { left: 37, top: 27, width: 26, height: 11 },
    pouchSize: { width: 24, height: 10 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'cummerbund_l',
    label: 'Каммербанд · лево',
    side: 'front',
    rect: { left: 30, top: 26, width: 9, height: 12 },
    pouchSize: { width: 8, height: 11 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'cummerbund_r',
    label: 'Каммербанд · право',
    side: 'front',
    rect: { left: 61, top: 26, width: 9, height: 12 },
    pouchSize: { width: 8, height: 11 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'belt_l',
    label: 'Пояс · лево',
    side: 'front',
    rect: { left: 32, top: 44, width: 14, height: 9 },
    pouchSize: { width: 12, height: 8 },
    requires: ['belt'],
    defaultCapacity: 1,
  },
  {
    id: 'belt_r',
    label: 'Пояс · право (кобура)',
    side: 'front',
    rect: { left: 54, top: 43.5, width: 12, height: 11 },
    pouchSize: { width: 10, height: 10 },
    requires: ['belt'],
    defaultCapacity: 1,
  },
  {
    id: 'back_top',
    label: 'Спина · верх (гидратор / рюкзак)',
    side: 'back',
    rect: { left: 38, top: 21, width: 24, height: 20 },
    pouchSize: { width: 20, height: 18 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'back_low',
    label: 'Спина · низ',
    side: 'back',
    rect: { left: 40, top: 40, width: 20, height: 8 },
    pouchSize: { width: 16, height: 7 },
    requires: ['plate'],
    defaultCapacity: 1,
  },
  {
    id: 'belt_back',
    label: 'Пояс · спина (IFAK)',
    side: 'back',
    rect: { left: 42, top: 45.5, width: 16, height: 7 },
    pouchSize: { width: 14, height: 6 },
    requires: ['belt'],
    defaultCapacity: 1,
  },
];

export function carrierHasPlate(carrier: CarrierKind): boolean {
  return carrier === 'plate' || carrier === 'plate_belt';
}

export function carrierHasBelt(carrier: CarrierKind): boolean {
  return carrier === 'belt' || carrier === 'plate_belt';
}

export function carrierIsSmersh(carrier: CarrierKind): boolean {
  return carrier === 'smersh';
}

/** Active MOLLE zones for current carrier (SMERSH → none). */
export function activeZones(carrier: CarrierKind): MolleZoneDef[] {
  if (carrierIsSmersh(carrier) || carrier === 'none') return [];
  return MOLLE_ZONES.filter((z) => {
    const needPlate = z.requires.includes('plate');
    const needBelt = z.requires.includes('belt');
    if (needPlate && !carrierHasPlate(carrier)) return false;
    if (needBelt && !carrierHasBelt(carrier)) return false;
    return true;
  });
}

export function zonesForSide(
  carrier: CarrierKind,
  side: ViewSide,
): MolleZoneDef[] {
  return activeZones(carrier).filter((z) => z.side === side);
}

export const MOLLE_ZONE_IDS: MolleZoneId[] = MOLLE_ZONES.map((z) => z.id);
