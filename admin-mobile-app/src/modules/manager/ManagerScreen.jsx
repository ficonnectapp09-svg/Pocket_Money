import React, { useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function ManagerScreen() {
  const qc = useQueryClient();
  const [editModal, setEditModal] = useState(false);
  const [pwdModal, setPwdModal] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '' });
  const [newPassword, setNewPassword] = useState('');

  const { data: mgr, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-mobile-manager'],
    queryFn: adminService.getManager,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-mobile-manager'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      mgr?._id ? adminService.updateManager(mgr._id, payload) : adminService.createManager(payload),
    onSuccess: () => {
      invalidate();
      setEditModal(false);
      Alert.alert('Saved', mgr?._id ? 'Manager updated.' : 'Single common Manager created.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Save failed'),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.updateManagerStatus(id, status),
    onSuccess: invalidate,
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Status update failed'),
  });

  const resetPwdMutation = useMutation({
    mutationFn: () => adminService.resetManagerPassword(mgr._id, newPassword),
    onSuccess: () => {
      setNewPassword('');
      setPwdModal(false);
      Alert.alert('Reset Complete', 'Manager password has been reset.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Password reset failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load Manager profile.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.badge}>SINGLE COMMON MANAGER (ONE ACCOUNT PLATFORM-WIDE)</Text>
        {mgr ? (
          <>
            <View style={styles.rowBetween}>
              <Text style={styles.name}>{mgr.fullName}</Text>
              <StatusBadge status={mgr.status} />
            </View>
            <Text style={styles.meta}>ID: {mgr.managerId}</Text>
            <Text style={styles.meta}>Email: {mgr.email}</Text>
            <Text style={styles.meta}>Mobile: {mgr.mobile}</Text>
            <Text style={styles.meta}>
              Last Login: {mgr.lastLoginAt ? new Date(mgr.lastLoginAt).toLocaleString('en-IN') : 'Never'}
            </Text>

            <View style={{ gap: 10, marginTop: 16 }}>
              <PrimaryButton
                title="Edit Manager Profile"
                onPress={() => {
                  setForm({ fullName: mgr.fullName, email: mgr.email, mobile: mgr.mobile, password: '' });
                  setEditModal(true);
                }}
              />
              <SecondaryButton
                title={mgr.status === 'ACTIVE' ? 'Deactivate Manager' : 'Activate Manager'}
                onPress={() =>
                  statusMutation.mutate({
                    id: mgr._id,
                    status: mgr.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
                  })
                }
              />
              <SecondaryButton title="Reset Manager Password" onPress={() => setPwdModal(true)} />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.meta}>No Manager account configured yet.</Text>
            <PrimaryButton
              title="Create Single Manager Account"
              style={{ marginTop: 14 }}
              onPress={() => {
                setForm({ fullName: '', email: '', mobile: '', password: '' });
                setEditModal(true);
              }}
            />
          </>
        )}
      </View>

      <Modal visible={editModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{mgr ? 'Edit Manager' : 'Create Single Manager'}</Text>
            <TextInput
              style={styles.input}
              placeholder="Full Name *"
              value={form.fullName}
              onChangeText={(v) => setForm((f) => ({ ...f, fullName: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Email *"
              autoCapitalize="none"
              keyboardType="email-address"
              value={form.email}
              onChangeText={(v) => setForm((f) => ({ ...f, email: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="10-digit Mobile *"
              keyboardType="phone-pad"
              maxLength={10}
              value={form.mobile}
              onChangeText={(v) => setForm((f) => ({ ...f, mobile: v }))}
            />
            {!mgr && (
              <TextInput
                style={styles.input}
                placeholder="Initial Password (min 8 chars) *"
                secureTextEntry
                value={form.password}
                onChangeText={(v) => setForm((f) => ({ ...f, password: v }))}
              />
            )}
            <View style={styles.modalBtns}>
              <SecondaryButton title="Cancel" onPress={() => setEditModal(false)} style={{ flex: 1 }} />
              <PrimaryButton
                title={saveMutation.isPending ? 'Saving...' : 'Save'}
                disabled={saveMutation.isPending}
                onPress={() => {
                  const payload = {
                    fullName: form.fullName.trim(),
                    email: form.email.trim(),
                    mobile: form.mobile.trim(),
                  };
                  if (!mgr) payload.password = form.password;
                  saveMutation.mutate(payload);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={pwdModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reset Manager Password</Text>
            <TextInput
              style={styles.input}
              placeholder="New Password (min 8 chars)"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <View style={styles.modalBtns}>
              <SecondaryButton title="Cancel" onPress={() => setPwdModal(false)} style={{ flex: 1 }} />
              <PrimaryButton
                title={resetPwdMutation.isPending ? 'Resetting...' : 'Reset Password'}
                disabled={resetPwdMutation.isPending || newPassword.length < 8}
                onPress={() => resetPwdMutation.mutate()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  err: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 18, borderWidth: 1, borderColor: COLORS.border },
  badge: { fontSize: 10, fontWeight: '800', color: COLORS.blue, marginBottom: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
