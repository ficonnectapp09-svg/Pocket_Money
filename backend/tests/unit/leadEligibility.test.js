import { validateLeadEligibilityForReward } from '../../src/modules/wallet/service/walletReward.service.js';
import { LEAD_STATUS } from '../../src/constants/leadStatus.js';
import { submitLeadSchema } from '../../src/modules/leads/validation/lead.validation.js';

describe('Lead Eligibility & Submission Validation', () => {
  const validProject = { _id: 'p1', status: 'Active' };
  const validLead = {
    _id: 'l1',
    status: LEAD_STATUS.APPROVED,
    rewardCredited: false,
    duplicateOfLeadId: null,
    consent: { obtained: true },
    rewardSnapshot: { amount: 200, currency: 'INR', version: 1 },
  };

  test('approves reward eligibility when all backend checks pass', () => {
    const result = validateLeadEligibilityForReward(validLead, validProject);
    expect(result.eligible).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('blocks reward credit if lead was already credited (idempotency)', () => {
    const result = validateLeadEligibilityForReward({ ...validLead, rewardCredited: true }, validProject);
    expect(result.eligible).toBe(false);
    expect(result.errors).toContain('Reward has already been credited for this lead');
  });

  test('blocks reward credit if lead is rejected, duplicate, or missing consent', () => {
    const res = validateLeadEligibilityForReward(
      {
        ...validLead,
        status: LEAD_STATUS.REJECTED,
        duplicateOfLeadId: 'l0',
        consent: { obtained: false },
      },
      validProject
    );
    expect(res.eligible).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('submitLeadSchema rejects missing customer consent or invalid mobile', () => {
    const { error } = submitLeadSchema.validate({
      projectId: 'p1',
      customer: {
        fullName: 'Rohan Verma',
        mobile: '4123456789',
        state: 'Karnataka',
        district: 'Bengaluru',
        city: 'Bengaluru',
        pincode: '560001',
      },
      consent: { obtained: false },
    });
    expect(error).toBeDefined();
  });
});
