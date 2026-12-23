import { beforeEach, describe, expect, it } from 'vitest';
import { usePathStore } from '../pathStore';
import { useRewardStore } from '../rewardStore';

describe('rewardStore', () => {
  beforeEach(() => useRewardStore.getState().reset());

  it('should forget what a checkpoint paid when it is started again', () => {
    useRewardStore.getState().paid('checkpoint-ch1', 30);
    usePathStore.getState().startCheckpoint('checkpoint-ch1');
    expect(useRewardStore.getState().xp['checkpoint-ch1']).toBeUndefined();
  });
});
