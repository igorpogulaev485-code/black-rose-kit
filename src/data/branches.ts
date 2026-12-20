import type { BranchId } from '../types';

export interface BranchInfo {
  id: BranchId;
  city: string;
  commander: string;
  allowedCamo: string[];
  bannedCamo: string[];
  /** Compact camo line under selected branch */
  camoSummary: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'ekb',
    city: 'Екатеринбург',
    commander: 'Михаил Михалев',
    allowedCamo: ['Спектр', 'Спектр СКВО', 'Олива'],
    bannedCamo: [],
    camoSummary:
      'Основной: ССО «Спектр» · резерв: «Олива» · доп.: «Спектр СКВО»',
  },
  {
    id: 'omsk',
    city: 'Омск',
    commander: 'Баха Алхазуров',
    allowedCamo: ['Спектр', 'Излом', 'Олива'],
    bannedCamo: ['Спектр СКВО'],
    camoSummary:
      'Основной: ССО «Спектр» · резерв: «Олива» · доп.: «Излом» («Спектр СКВО» не допускается)',
  },
  {
    id: 'chel',
    city: 'Челябинск',
    commander: 'Tarin Br',
    allowedCamo: ['Спектр', 'Спектр СКВО', 'Олива'],
    bannedCamo: [],
    camoSummary:
      'Основной: ССО «Спектр» · резерв: «Олива» · доп.: «Спектр СКВО»',
  },
];

/** Active ФСК branches only: Екатеринбург, Омск, Челябинск. */
export const VK_COMMANDER = 'https://vk.me/black_rose_fsk';

export const OLIVE_FALLBACK_NOTE =
  'Общий резерв во всех отделениях: однотонная «Олива» (допустима при перебоях со «Спектром» у производителя, с последующим переходом на «Спектр»).';

export function getBranch(id: BranchId): BranchInfo {
  return BRANCHES.find((b) => b.id === id) ?? BRANCHES[0];
}

export function isCamoAllowed(branchId: BranchId, camoName: string): boolean {
  const branch = getBranch(branchId);
  if (branch.bannedCamo.some((c) => camoName.includes(c))) return false;
  if (branch.allowedCamo.length === 0) return true;
  return branch.allowedCamo.some((c) => camoName.includes(c) || camoName === c);
}
