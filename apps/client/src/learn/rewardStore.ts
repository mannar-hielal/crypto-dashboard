/** The XP the server said a finish or a pass paid, to say so on screen. In memory only */

import { create } from 'zustand';

interface RewardState {
  xp: Partial<Record<string, number>>;
  paid: (itemId: string, amount: number | undefined) => void;
  /** A new run of the item: what an earlier one paid is no longer news */
  clear: (itemId: string) => void;
  reset: () => void;
}

export const useRewardStore = create<RewardState>()((set) => ({
  xp: {},
  paid: (itemId, amount) => {
    if (typeof amount === 'number' && amount > 0) {
      set((s) => ({ xp: { ...s.xp, [itemId]: amount } }));
    }
  },
  clear: (itemId) => set((s) => ({ xp: { ...s.xp, [itemId]: undefined } })),
  reset: () => set({ xp: {} }),
}));
