import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { PrimaryButton } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function SettingsScreen() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    platformName: '',
    supportEmail: '',
    supportPhone: '',
    minWithdrawalAmount: '',
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-mobile-settings'],
    queryFn: adminService.getSettings,
  });

  useEffect(() => {
    if (data) {
      setForm({
        platformName: data.platformName || 'Pocket Money',
        supportEmail: data.supportEmail || '',
        supportPhone: data.supportPhone || '',
        minWithdrawalAmount: String(data.minWithdrawalAmount ?? 100),
      });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: adminService.updateSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-mobile-settings'] });
      Alert.alert('Saved', 'Platform settings updated.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Save failed'),
  });

  const pwMutation = useMutation({
    mutationFn: adminService.changePassword,
    onSuccess: () => {
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Alert.alert('Success', 'Password changed successfully.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Password change failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load settings.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Platform Configuration</Text>
        <Text style={styles.label}>Platform Name</Text>
        <TextInput style={styles.input} value={form.platformName} onChangeText={(v) => setForm((f) => ({ ...f, platformName: v }))} />

        <Text style={styles.label}>Support Email</Text>
        <TextInput style={styles.input} autoCapitalize="none" value={form.supportEmail} onChangeText={(v) => setForm((f) => ({ ...f, supportEmail: v }))} />

        <Text style={styles.label}>Support Phone</Text>
        <TextInput style={styles.input} keyboardType="phone-pad" value={form.supportPhone} onChangeText={(v) => setForm((f) => ({ ...f, supportPhone: v }))} />

        <Text style={styles.label}>Minimum Withdrawal (INR)</Text>
        <TextInput style={styles.input} keyboardType="numeric" value={form.minWithdrawalAmount} onChangeText={(v) => setForm((f) => ({ ...f, minWithdrawalAmount: v }))} />

        <PrimaryButton
          title={mutation.isPending ? 'Saving...' : 'Save Platform Settings'}
          disabled={mutation.isPending}
          onPress={() =>
            mutation.mutate({
              platformName: form.platformName.trim(),
              supportEmail: form.supportEmail.trim(),
              supportPhone: form.supportPhone.trim(),
              minWithdrawalAmount: Number(form.minWithdrawalAmount) || 0,
            })
          }
          style={{ marginTop: 8 }}
        />
      </View>

      <View style={[styles.card, { marginTop: 14, marginBottom: 24 }]}>
        <Text style={styles.title}>Security & Change Password</Text>
        <Text style={styles.label}>Current Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Enter current password"
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          value={pwForm.currentPassword}
          onChangeText={(v) => setPwForm((f) => ({ ...f, currentPassword: v }))}
        />
        <Text style={styles.label}>New Password (min 8 chars)</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Minimum 8 characters"
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          value={pwForm.newPassword}
          onChangeText={(v) => setPwForm((f) => ({ ...f, newPassword: v }))}
        />
        <Text style={styles.label}>Confirm New Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Re-enter new password"
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          value={pwForm.confirmPassword}
          onChangeText={(v) => setPwForm((f) => ({ ...f, confirmPassword: v }))}
        />
        <PrimaryButton
          title={pwMutation.isPending ? 'Updating...' : 'Change Password'}
          disabled={pwMutation.isPending}
          onPress={() => {
            if (pwForm.newPassword.length < 8) {
              return Alert.alert('Validation', 'New password must be at least 8 characters.');
            }
            if (pwForm.newPassword !== pwForm.confirmPassword) {
              return Alert.alert('Validation', 'New password and confirm password must match.');
            }
            pwMutation.mutate(pwForm);
          }}
          style={{ marginTop: 8 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  err: { color: COLORS.danger, fontWeight: '700' },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, borderWidth: 1, borderColor: COLORS.border },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 11, minHeight: 48, marginBottom: 12, fontSize: 15, color: '#15263B', backgroundColor: '#FFFFFF' },
});
