import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '../../../context/AuthContext';
import { managerMobileService } from '../leads/services/mobileApi';
import { PrimaryButton } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

function PasswordField({ label, placeholder, value, onChangeText, visible, onToggle }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.pwRow}>
        <TextInput
          style={styles.pwInput}
          secureTextEntry={!visible}
          placeholder={placeholder}
          placeholderTextColor="#64748B"
          autoCapitalize="none"
          autoCorrect={false}
          value={value}
          onChangeText={onChangeText}
        />
        <TouchableOpacity onPress={onToggle} style={styles.eyeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          {visible ? <EyeOff size={18} color={COLORS.navy} /> : <Eye size={18} color="#64748B" />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function ManagerProfileScreen() {
  const { user, logout } = useAuth();
  const { data: dash } = useQuery({
    queryKey: ['common-mgr-dashboard'],
    queryFn: managerMobileService.getDashboard,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
    if (!pwForm.currentPassword) {
      return setPwError('Current password is required.');
    }
    if (pwForm.newPassword.length < 8) {
      return setPwError('New password must be at least 8 characters.');
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwError('New password and confirm password do not match.');
    }
    return pwMutation.mutate(pwForm);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 36 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.name}>{user?.fullName || 'Common Manager'}</Text>
          <Text style={styles.role}>Single Common Manager • {user?.status || 'ACTIVE'}</Text>
          <View style={styles.divider} />
          <Text style={styles.meta}>Email: {user?.email || '—'}</Text>
          <Text style={styles.meta}>Mobile: {user?.mobile || '—'}</Text>
          <Text style={styles.meta}>Responsibilities: Lead &amp; Bank Verification (All Projects)</Text>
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
          <Text style={styles.sectionTitle}>Security &amp; Change Password</Text>
          {pwError ? <Text style={styles.errBanner}>{pwError}</Text> : null}
          {pwSuccess ? <Text style={styles.okBanner}>{pwSuccess}</Text> : null}

          <PasswordField
            label="Current Password"
            placeholder="Enter current password"
            value={pwForm.currentPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, currentPassword: v }))}
            visible={showCurrent}
            onToggle={() => setShowCurrent((s) => !s)}
          />
          <PasswordField
            label="New Password"
            placeholder="Minimum 8 characters"
            value={pwForm.newPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, newPassword: v }))}
            visible={showNew}
            onToggle={() => setShowNew((s) => !s)}
          />
          <PasswordField
            label="Confirm New Password"
            placeholder="Re-enter new password"
            value={pwForm.confirmPassword}
            onChangeText={(v) => setPwForm((f) => ({ ...f, confirmPassword: v }))}
            visible={showConfirm}
            onToggle={() => setShowConfirm((s) => !s)}
          />

          <PrimaryButton
            title={pwMutation.isPending ? 'Updating...' : 'Change Password'}
            disabled={pwMutation.isPending}
            onPress={handleSubmit}
            style={{ marginTop: 4 }}
          />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  name: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  role: { fontSize: 12, fontWeight: '700', color: COLORS.blue, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.bg, marginVertical: 12 },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  statRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 10, alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  statLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  fieldWrap: { marginBottom: 12 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#15263B', marginBottom: 6 },
  pwRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: RADIUS.md,
    backgroundColor: '#FFFFFF',
    minHeight: 48,
    paddingHorizontal: 12,
  },
  pwInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#15263B',
    paddingVertical: 10,
  },
  eyeBtn: { paddingLeft: 10 },
  errBanner: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    color: '#B91C1C',
    padding: 10,
    borderRadius: RADIUS.md,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  okBanner: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    color: '#065F46',
    padding: 10,
    borderRadius: RADIUS.md,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  logoutBtn: { backgroundColor: COLORS.danger, padding: 14, borderRadius: RADIUS.md, alignItems: 'center', marginBottom: 20 },
  logoutText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
