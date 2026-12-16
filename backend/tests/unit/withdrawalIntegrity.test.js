import { validateWithdrawalEligibility } from '../../src/modules/withdrawals/service/withdrawal.service.js';
import { markPaidSchema } from '../../src/modules/withdrawals/validation/withdrawal.validation.js';
import { PaymentRecord } from '../../src/modules/payments/model/PaymentRecord.model.js';

describe('Wallet & Withdrawal Financial Integrity', () => {
  const settings = { minWithdrawalAmount: 100, maxWithdrawalAmount: 10000, dailyWithdrawalLimit: 15000 };

  test('allows valid withdrawal within balance and limits', () => {
    const res = validateWithdrawalEligibility({
      amount: 500,
      availableBalance: 1200,
      todayTotalWithdrawn: 0,
      settings,
    });
    expect(res.valid).toBe(true);
  });

  test('blocks withdrawal exceeding available balance', () => {
    const res = validateWithdrawalEligibility({
      amount: 1500,
      availableBalance: 1200,
      todayTotalWithdrawn: 0,
      settings,
    });
    expect(res.valid).toBe(false);
    expect(res.errors).toContain('Insufficient available wallet balance');
  });

  test('blocks withdrawal below min or exceeding daily limit', () => {
    const low = validateWithdrawalEligibility({
      amount: 50,
      availableBalance: 500,
      todayTotalWithdrawn: 0,
      settings,
    });
    expect(low.valid).toBe(false);

    const overDaily = validateWithdrawalEligibility({
      amount: 6000,
      availableBalance: 20000,
      todayTotalWithdrawn: 10000,
      settings,
    });
    expect(overDaily.valid).toBe(false);
  });

  test('markPaidSchema requires transferConfirmed=true and UTR/reference', () => {
    const { error } = markPaidSchema.validate({
      paymentMethod: 'UPI',
      utrOrReference: 'UTR123456',
      paymentDate: new Date().toISOString(),
      transferConfirmed: false,
    });
    expect(error).toBeDefined();

    const ok = markPaidSchema.validate({
      paymentMethod: 'UPI',
      utrOrReference: 'UTR123456',
      paymentDate: new Date().toISOString(),
      transferConfirmed: true,
    });
    expect(ok.error).toBeUndefined();
  });

  test('PaymentRecord enforces unique withdrawalRequestId to prevent duplicate payouts', () => {
    const path = PaymentRecord.schema.path('withdrawalRequestId');
    expect(path.options.unique).toBe(true);
  });
});
