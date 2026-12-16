import { selectRewardByPrecedence } from '../../src/modules/rewards/service/reward.service.js';
import { REWARD_LEVELS, REWARD_TYPES } from '../../src/constants/rewardTypes.js';

describe('Dynamic Reward Precedence (Project > Subcategory > Category)', () => {
  const categoryId = 'cat-1';
  const subcategoryId = 'sub-1';
  const projectId = 'proj-1';

  const catReward = {
    _id: 'r-cat',
    level: REWARD_LEVELS.CATEGORY,
    categoryId,
    rewardType: REWARD_TYPES.FIXED,
    amount: 100,
    isActive: true,
  };

  const subReward = {
    _id: 'r-sub',
    level: REWARD_LEVELS.SUBCATEGORY,
    subcategoryId,
    rewardType: REWARD_TYPES.FIXED,
    amount: 150,
    isActive: true,
  };

  const projReward = {
    _id: 'r-proj',
    level: REWARD_LEVELS.PROJECT,
    projectId,
    rewardType: REWARD_TYPES.FIXED,
    amount: 500,
    isActive: true,
  };

  test('selects Project reward over Subcategory and Category rewards', () => {
    const selected = selectRewardByPrecedence([catReward, subReward, projReward], {
      projectId,
      subcategoryId,
      categoryId,
    });
    expect(selected._id).toBe('r-proj');
    expect(selected.amount).toBe(500);
  });

  test('falls back to Subcategory reward when no Project reward is active', () => {
    const selected = selectRewardByPrecedence([catReward, subReward, { ...projReward, isActive: false }], {
      projectId,
      subcategoryId,
      categoryId,
    });
    expect(selected._id).toBe('r-sub');
    expect(selected.amount).toBe(150);
  });

  test('falls back to Category reward when neither Project nor Subcategory reward exists', () => {
    const selected = selectRewardByPrecedence([catReward], {
      projectId,
      subcategoryId,
      categoryId,
    });
    expect(selected._id).toBe('r-cat');
    expect(selected.amount).toBe(100);
  });

  test('ignores expired or future-dated reward configurations', () => {
    const expiredProj = {
      ...projReward,
      effectiveTo: new Date(Date.now() - 60000),
    };
    const selected = selectRewardByPrecedence([catReward, expiredProj], {
      projectId,
      subcategoryId,
      categoryId,
    });
    expect(selected._id).toBe('r-cat');
  });
});
