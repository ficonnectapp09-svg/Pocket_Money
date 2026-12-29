import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Sliders } from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import {
  ErrorState,
  ExecutiveInput,
  PasswordInput,
  PrimaryButton,
  SkeletonList,
} from '../../components/common/ExecutiveUI';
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

  if (isLoading) return <SkeletonList count={3} />;
  if (isError) return <ErrorState message="Failed to load platform settings." onRetry={refetch} />;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Sliders size={17} color={COLORS.accent} />
            <Text style={styles.title}>Platform Configuration</Text>
          </View>

          <ExecutiveInput
            label="Platform Name"
            required
            value={form.platformName}
            onChangeText={(v) => setForm((f) => ({ ...f, platformName: v }))}
          />
          <ExecutiveInput
            label="Support Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={form.supportEmail}
            onChangeText={(v) => setForm((f) => ({ ...f, supportEmail: v }))}
          />
          <ExecutiveInput
            label="Support Phone"
            keyboardType="phone-pad"
            value={form.supportPhone}
            onChangeText={(v) => setForm((f) => ({ ...f, supportPhone: v }))}
          />
          <ExecutiveInput
            label="Minimum Withdrawal (INR)"
            keyboardType="numeric"
            value={form.minWithdrawalAmount}
            onChangeText={(v) => setForm((f) => ({ ...f, minWithdrawalAmount: v }))}
          />

          <PrimaryButton
            title="Save Platform Settings"
            loading={mutation.isPending}
            onPress={() =>
              mutation.mutate({
                platformName: form.platformName.trim(),
                supportEmail: form.supportEmail.trim(),
                supportPhone: form.supportPhone.trim(),
                minWithdrawalAmount: Number(form.minWithdrawalAmount) || 0,
              })
            }
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Lock size={17} color={COLORS.accent} />
            <Text style={styles.title}>Security & Password</Text>
          </View>

          <PasswordInput
            label="Current Password"
            required
            placeholder="Enter current password"
            value={pwForm.currentPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, currentPassword: v }))}
          />
          <PasswordInput
            label="New Password (min 8 chars)"
            required
            placeholder="Minimum 8 characters"
            value={pwForm.newPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, newPassword: v }))}
          />
          <PasswordInput
            label="Confirm New Password"
            required
            placeholder="Re-enter new password"
            value={pwForm.confirmPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, confirmPassword: v }))}
          />

          <PrimaryButton
            title="Update Password"
            loading={pwMutation.isPending}
            onPress={() => {
              if (!pwForm.currentPassword) {
                return Alert.alert('Validation', 'Enter your current password.');
              }
              if (pwForm.newPassword.length < 8) {
                return Alert.alert('Validation', 'New password must be at least 8 characters.');
              }
              if (pwForm.newPassword !== pwForm.confirmPassword) {
                return Alert.alert('Validation', 'New password and confirm password must match.');
              }
              pwMutation.mutate(pwForm);
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
});
