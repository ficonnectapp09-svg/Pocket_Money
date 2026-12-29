import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Lock, LogOut } from 'lucide-react-native';
import { useAuth } from '../../../context/AuthContext';
import { managerMobileService } from '../leads/services/mobileApi';
import { MgrPasswordInput, MgrPrimaryButton } from '../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../theme/managerTokens';

export default function ManagerProfileScreen() {
  const { user, logout } = useAuth();
  const { data: dash } = useQuery({
    queryKey: ['common-mgr-dashboard'],
    queryFn: managerMobileService.getDashboard,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');

  const pwMutation = useMutation({
    mutationFn: managerMobileService.changePassword,
    onSuccess: () => {
      setPwError('');
      setPwSuccess('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Alert.alert('Success', 'Password changed successfully.');
    },
    onError: (e) => {
      const msg = e?.response?.data?.message || 'Password change failed';
      setPwSuccess('');
      setPwError(msg);
      Alert.alert('Error', msg);
    },
  });

  const handleSubmit = () => {
    setPwError('');
    setPwSuccess('');
    if (!pwForm.currentPassword) return setPwError('Current password is required.');
    if (pwForm.newPassword.length < 8) return setPwError('New password must be at least 8 characters.');
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwError('New password and confirm password do not match.');
    }
    return pwMutation.mutate(pwForm);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: MGR_COLORS.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.fullName || 'MG').slice(0, 2).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.fullName || 'Common Manager'}</Text>
            <Text style={styles.role}>Operations Pro • {user?.status || 'ACTIVE'}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Account Details</Text>
          <Text style={styles.meta}>Email: {user?.email || '—'}</Text>
          <Text style={styles.meta}>Mobile: {user?.mobile || '—'}</Text>
          <Text style={styles.meta}>Scope: Lead &amp; Bank Verification (All Projects)</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Performance Summary</Text>
          <View style={styles.statRow}>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{dash?.totalLeads ?? 0}</Text>
              <Text style={styles.statLbl}>Total</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{dash?.approved ?? 0}</Text>
              <Text style={styles.statLbl}>Approved</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{dash?.rejected ?? 0}</Text>
              <Text style={styles.statLbl}>Rejected</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{dash?.approvalRate ?? 0}%</Text>
              <Text style={styles.statLbl}>Rate</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.pwHeader}>
            <Lock size={17} color={MGR_COLORS.accent} />
            <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Security &amp; Change Password</Text>
          </View>
          {pwError ? <Text style={styles.errBox}>{pwError}</Text> : null}
          {pwSuccess ? <Text style={styles.okBox}>{pwSuccess}</Text> : null}

          <MgrPasswordInput
            label="Current Password"
            required
            placeholder="Enter current password"
            value={pwForm.currentPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, currentPassword: v }))}
          />
          <MgrPasswordInput
            label="New Password (min 8 chars)"
            required
            placeholder="Minimum 8 characters"
            value={pwForm.newPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, newPassword: v }))}
          />
          <MgrPasswordInput
            label="Confirm New Password"
            required
            placeholder="Re-enter new password"
            value={pwForm.confirmPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, confirmPassword: v }))}
          />

          <MgrPrimaryButton
            title="Update Password"
            loading={pwMutation.isPending}
            onPress={handleSubmit}
          />
        </View>

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() =>
            Alert.alert('Logout', 'Sign out of Manager Operations?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Logout', style: 'destructive', onPress: logout },
            ])
          }
        >
          <LogOut size={17} color={MGR_COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 16 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: MGR_COLORS.primary,
    borderRadius: MGR_RADIUS.xl,
    padding: 18,
    marginBottom: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: MGR_COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '800', color: MGR_COLORS.white },
  name: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.white },
  role: { fontSize: 12, color: '#FED7AA', marginTop: 2, fontWeight: '700' },
  card: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.primary, marginBottom: 10 },
  meta: { fontSize: 13, color: MGR_COLORS.textSecondary, marginBottom: 4 },
  statRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    backgroundColor: MGR_COLORS.bg,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  statVal: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
  statLbl: { fontSize: 11, color: MGR_COLORS.textSecondary, marginTop: 2 },
  pwHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  errBox: {
    backgroundColor: MGR_COLORS.dangerBg,
    color: MGR_COLORS.danger,
    padding: 10,
    borderRadius: MGR_RADIUS.sm,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  okBox: {
    backgroundColor: MGR_COLORS.successBg,
    color: MGR_COLORS.success,
    padding: 10,
    borderRadius: MGR_RADIUS.sm,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: MGR_COLORS.dangerBg,
    borderRadius: MGR_RADIUS.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: MGR_COLORS.danger },
});
