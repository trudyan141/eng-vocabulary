import type { IeltsPlacementTestSet } from '@/types/ielts';
import { PLACEMENT_SETS_A } from './placement-sets-a';
import { PLACEMENT_SETS_B } from './placement-sets-b';

export const IELTS_PLACEMENT_BANK: IeltsPlacementTestSet[] = [
  ...PLACEMENT_SETS_A,
  ...PLACEMENT_SETS_B,
];
