import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { BalanceCard, PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

const SUGGESTED_AMOUNTS = [500, 1000, 2000, 5000];

export default function WalletScreen({ navigation }) {
  const qc = useQueryClient();
  const [amount, setAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('UPI');

  const { data: wallet, isLoading } = useQuery({
    queryKey: ['common-user-wallet'],
    queryFn: userMobileService.getWallet,
  });

  const { data: bankStatusData } = useQuery({
    queryKey: ['common-user-bank-status'],
    queryFn: userMobileService.getBankStatus,
  });

  const { data: withdrawals = [] } = useQuery({
    queryKey: ['common-user-withdrawals'],
    queryFn: userMobileService.getWithdrawals,
  });

  const vStatus = bankStatusData?.verificationStatus || 'Not Added';
  const canWithdraw = ['Verified', 'Change Requested'].includes(vStatus);

  const withdrawMutation = useMutation({
    mutationFn: userMobileService.requestWithdrawal,
    onSuccess: () => {
      setAmount('');
      qc.invalidateQueries({ queryKey: ['common-user-wallet'] });
      qc.invalidateQueries({ queryKey: ['common-user-withdrawals'] });
      Alert.alert('Request Submitted', 'Your withdrawal request is pending manual payout review.');
    },
    onError: (err) => Alert.alert('Error', err.response?.data?.message || 'Withdrawal failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 28 }}>
      <BalanceCard
        label="Available Balance"
        amount={wallet?.availableBalance ?? 0}
        subtitle={`Earned: ₹${wallet?.totalEarned ?? 0} • Reserved: ₹${wallet?.reservedWithdrawal ?? 0} • Paid: ₹${wallet?.totalWithdrawn ?? 0}`}
      />

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Request Withdrawal</Text>
        {!canWithdraw ? (
          <View>
            <Text style={styles.note}>
              {vStatus === 'Pending Review'
                ? 'Your bank details are under review. You can request a withdrawal after verification.'
                : 'Add your bank details to request a withdrawal.'}
            </Text>
            <PrimaryButton
              title={vStatus === 'Pending Review' ? 'View Bank Status' : 'Add Bank Details'}
              onPress={() => navigation.navigate('BankDetails')}
              style={{ marginTop: 12 }}
            />
          </View>
        ) : (
          <>
            <View style={styles.chipsRow}>
              {SUGGESTED_AMOUNTS.map((amt) => (
                <TouchableOpacity key={amt} style={styles.chip} onPress={() => setAmount(String(amt))}>
                  <Text style={styles.chipText}>₹{amt}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter Amount (INR)"
              value={amount}
              onChangeText={setAmount}
            />

            <View style={styles.methodRow}>
              {['UPI', 'BANK_TRANSFER'].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[styles.methodBtn, payoutMethod === m && styles.methodBtnActive]}
                  onPress={() => setPayoutMethod(m)}
                >
                  <Text style={[styles.methodText, payoutMethod === m && styles.methodTextActive]}>
                    {m === 'UPI' ? 'UPI' : 'Bank Transfer'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <PrimaryButton
              title={withdrawMutation.isPending ? 'Submitting...' : 'Confirm Withdrawal Request'}
              disabled={withdrawMutation.isPending || !amount}
              onPress={() =>
                withdrawMutation.mutate({ amount: Number(amount), payoutMethod })
              }
            />
            <Text style={styles.note}>Payouts are processed manually by Super Admin after transfer confirmation.</Text>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Withdrawal History</Text>
        {!withdrawals.length ? (
          <Text style={styles.empty}>No withdrawal requests yet.</Text>
        ) : (
          withdrawals.map((w) => (
            <View key={w._id} style={styles.historyRow}>
              <View>
                <Text style={styles.historyAmt}>₹{w.amount} ({w.payoutMethod})</Text>
                <Text style={styles.historyMeta}>{w.withdrawalId} {w.paymentRecordId?.utrOrReference ? `• UTR: ${w.paymentRecordId.utrOrReference}` : ''}</Text>
              </View>
              <StatusBadge status={w.status} />
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, marginTop: 16, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  chipsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { flex: 1, backgroundColor: COLORS.mint, borderRadius: RADIUS.sm, paddingVertical: 8, alignItems: 'center' },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, marginBottom: 12, fontSize: 15, fontWeight: '600' },
  methodRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  methodBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: 10, alignItems: 'center' },
  methodBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  methodText: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  methodTextActive: { color: COLORS.yellow },
  note: { fontSize: 11, color: COLORS.textSecondary, marginTop: 10, textAlign: 'center' },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  historyAmt: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  historyMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  empty: { fontSize: 12, color: COLORS.textSecondary },
});
