import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { PrimaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';
const COLORS = USER_COLORS;
const RADIUS = USER_RADIUS;

export default function BankDetailsScreen() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    accountType: 'SAVINGS',
    upiId: '',
  });

  const { data: statusData, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-bank-status'],
    queryFn: userMobileService.getBankStatus,
  });

  const mutation = useMutation({
    mutationFn: userMobileService.updateBankDetails,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['common-user-bank-status'] });
      qc.invalidateQueries({ queryKey: ['common-user-profile'] });
      qc.invalidateQueries({ queryKey: ['common-user-dashboard'] });
      setForm({
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        confirmAccountNumber: '',
        ifscCode: '',
        accountType: 'SAVINGS',
        upiId: '',
      });
      Alert.alert(
        'Submitted for Review',
        'Your bank details have been submitted successfully and are currently under review. You will be able to use these details for withdrawals after Manager verification.'
      );
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Submission failed'),
  });

  if (isLoading) {
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  }

  const vStatus = statusData?.verificationStatus || 'Not Added';
  const bank = statusData?.bankDetails || {};
  const pendingReq = statusData?.pendingRequest;

  const handleSubmit = () => {
    if (!form.accountHolderName.trim() || !form.bankName.trim()) {
      return Alert.alert('Validation', 'Account holder name and bank name are required.');
    }
    if (!form.accountNumber.trim() || form.accountNumber.trim().length < 6) {
      return Alert.alert('Validation', 'Enter a valid account number.');
    }
    if (form.accountNumber.trim() !== form.confirmAccountNumber.trim()) {
      return Alert.alert('Validation', 'Account number and confirm account number must match.');
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.trim().toUpperCase())) {
      return Alert.alert('Validation', 'Enter a valid 11-character IFSC code (e.g. HDFC0001234).');
    }

    return mutation.mutate({
      accountHolderName: form.accountHolderName.trim(),
      bankName: form.bankName.trim(),
      accountNumber: form.accountNumber.trim(),
      confirmAccountNumber: form.confirmAccountNumber.trim(),
      ifscCode: form.ifscCode.trim().toUpperCase(),
      accountType: form.accountType,
      upiId: form.upiId.trim(),
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      {/* Current Status Card */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Bank Verification Status</Text>
          <StatusBadge status={vStatus} />
        </View>

        {vStatus === 'Pending Review' && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoText}>
              Your request is under review. You can request a withdrawal after Manager verification.
            </Text>
          </View>
        )}

        {vStatus === 'Change Requested' && (
          <View style={styles.infoBanner}>
            <Text style={styles.infoText}>
              Your bank change request is under review. Your existing verified bank details remain active until approval.
            </Text>
          </View>
        )}

        {vStatus === 'Rejected' && bank.rejectionReason ? (
          <View style={styles.errBanner}>
            <Text style={styles.errText}>Rejected: {bank.rejectionReason}</Text>
          </View>
        ) : null}

        {bank.accountNumberMasked ? (
          <View style={styles.kvBox}>
            <Text style={styles.kv}>Holder: {bank.accountHolderName}</Text>
            <Text style={styles.kv}>Bank: {bank.bankName} ({bank.accountType || 'SAVINGS'})</Text>
            <Text style={styles.kv}>Account: {bank.accountNumberMasked}</Text>
            <Text style={styles.kv}>IFSC: {bank.ifscCode}</Text>
            {bank.upiId ? <Text style={styles.kv}>UPI: {bank.upiId}</Text> : null}
          </View>
        ) : null}
      </View>

      {/* Form Card (disabled if a Pending Review request already exists) */}
      {!pendingReq && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {vStatus === 'Verified' ? 'Request Bank Details Change' : 'Add Bank Details'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Account Holder Name *"
            placeholderTextColor={COLORS.textSecondary}
            value={form.accountHolderName}
            onChangeText={(v) => setForm((f) => ({ ...f, accountHolderName: v }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Bank Name *"
            placeholderTextColor={COLORS.textSecondary}
            value={form.bankName}
            onChangeText={(v) => setForm((f) => ({ ...f, bankName: v }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Account Number *"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            value={form.accountNumber}
            onChangeText={(v) => setForm((f) => ({ ...f, accountNumber: v }))}
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Account Number *"
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="numeric"
            value={form.confirmAccountNumber}
            onChangeText={(v) => setForm((f) => ({ ...f, confirmAccountNumber: v }))}
          />
          <TextInput
            style={styles.input}
            placeholder="IFSC Code * (e.g. HDFC0001234)"
            placeholderTextColor={COLORS.textSecondary}
            autoCapitalize="characters"
            value={form.ifscCode}
            onChangeText={(v) => setForm((f) => ({ ...f, ifscCode: v }))}
          />

          <View style={styles.typeRow}>
            {['SAVINGS', 'CURRENT'].map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, form.accountType === t && styles.typeBtnActive]}
                onPress={() => setForm((f) => ({ ...f, accountType: t }))}
              >
                <Text style={[styles.typeText, form.accountType === t && styles.typeTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="UPI ID (optional, e.g. name@upi)"
            placeholderTextColor={COLORS.textSecondary}
            autoCapitalize="none"
            value={form.upiId}
            onChangeText={(v) => setForm((f) => ({ ...f, upiId: v }))}
          />

          <PrimaryButton
            title={mutation.isPending ? 'Submitting...' : vStatus === 'Verified' ? 'Submit Change Request' : 'Submit for Verification'}
            disabled={mutation.isPending}
            onPress={handleSubmit}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.primary, marginBottom: 8 },
  infoBanner: { backgroundColor: USER_COLORS.warningBg, borderRadius: USER_RADIUS.md, padding: 10, marginTop: 8 },
  infoText: { fontSize: 12, color: USER_COLORS.warning, fontWeight: '700' },
  errBanner: { backgroundColor: USER_COLORS.dangerBg, borderRadius: USER_RADIUS.md, padding: 10, marginTop: 8 },
  errText: { fontSize: 12, color: USER_COLORS.danger, fontWeight: '700' },
  kvBox: { backgroundColor: USER_COLORS.bg, borderRadius: USER_RADIUS.md, padding: 12, marginTop: 10, gap: 4 },
  kv: { fontSize: 13, color: USER_COLORS.textPrimary, fontWeight: '600' },
  input: { backgroundColor: USER_COLORS.surfaceMuted, borderWidth: 1, borderColor: USER_COLORS.borderMuted, borderRadius: USER_RADIUS.md, padding: 11, marginBottom: 10, fontSize: 14, color: USER_COLORS.textPrimary },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  typeBtn: { flex: 1, borderWidth: 1, borderColor: USER_COLORS.borderMuted, borderRadius: USER_RADIUS.md, paddingVertical: 10, alignItems: 'center', backgroundColor: USER_COLORS.surfaceMuted },
  typeBtnActive: { backgroundColor: USER_COLORS.primary, borderColor: USER_COLORS.primary },
  typeText: { fontSize: 12, fontWeight: '700', color: USER_COLORS.textPrimary },
  typeTextActive: { color: USER_COLORS.white },
});
