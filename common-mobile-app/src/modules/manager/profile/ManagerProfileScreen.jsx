import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../context/AuthContext';
import { managerMobileService } from '../leads/services/mobileApi';
import { PrimaryButton } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function ManagerProfileScreen() {
  const { user, logout } = useAuth();
  const { data: dash } = useQuery({
    queryKey: ['common-mgr-dashboard'],
    queryFn: managerMobileService.getDashboard,
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const pwMutation = useMutation({
    mutationFn: managerMobileService.changePassword,
    onSuccess: () => {
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      Alert.alert('Success', 'Password changed successfully.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Password change failed'),
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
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
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Current Password"
          value={pwForm.currentPassword}
          onChangeText={(v) => setPwForm((f) => ({ ...f, currentPassword: v }))}
        />
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="New Password (min 8 characters)"
          value={pwForm.newPassword}
          onChangeText={(v) => setPwForm((f) => ({ ...f, newPassword: v }))}
        />
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Confirm New Password"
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
              return Alert.alert('Validation', 'Passwords do not match.');
            }
            pwMutation.mutate(pwForm);
          }}
        />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: COLORS.border },
  name: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  role: { fontSize: 12, fontWeight: '700', color: COLORS.blue, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.bg, marginVertical: 12 },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginBottom: 10 },
  statRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 10, alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  statLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  logoutBtn: { backgroundColor: COLORS.danger, padding: 14, borderRadius: RADIUS.md, alignItems: 'center', marginBottom: 20 },
  logoutText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
});
