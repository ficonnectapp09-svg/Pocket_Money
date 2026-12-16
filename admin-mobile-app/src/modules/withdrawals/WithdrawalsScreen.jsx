import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

const STATUSES = ['ALL', 'Pending', 'Approved', 'Processing', 'Paid', 'Rejected', 'Failed'];

export default function WithdrawalsScreen({ route }) {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState(route?.params?.initialStatus || 'ALL');
  const [selected, setSelected] = useState(null);
  const [utr, setUtr] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (route?.params?.initialStatus) setStatusFilter(route.params.initialStatus);
  }, [route?.params?.initialStatus]);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-withdrawals'],
    queryFn: () => adminService.getWithdrawals({ limit: 100 }),
  });

  const withdrawals = useMemo(() => (Array.isArray(data) ? data : data?.items || []), [data]);

  const filtered = useMemo(
    () => withdrawals.filter((w) => statusFilter === 'ALL' || w.status === statusFilter),
    [withdrawals, statusFilter]
  );

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-mobile-withdrawals'] });
    qc.invalidateQueries({ queryKey: ['admin-mobile-dashboard'] });
    setSelected(null);
    setUtr('');
    setReason('');
  };

  const approveMut = useMutation({
    mutationFn: (id) => adminService.approveWithdrawal(id),
    onSuccess: invalidate,
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Action failed'),
  });

  const processingMut = useMutation({
    mutationFn: (id) => adminService.markWithdrawalProcessing(id),
    onSuccess: invalidate,
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Action failed'),
  });

  const paidMut = useMutation({
    mutationFn: ({ id, utrOrReference, paymentMethod }) =>
      adminService.markWithdrawalPaid(id, { utrOrReference, paymentMethod }),
    onSuccess: () => {
      invalidate();
      Alert.alert('Paid', 'Manual payment recorded and withdrawal marked Paid.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Action failed'),
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, reasonText }) => adminService.rejectWithdrawal(id, reasonText),
    onSuccess: invalidate,
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Action failed'),
  });

  const failMut = useMutation({
    mutationFn: ({ id, reasonText }) => adminService.markWithdrawalFailed(id, reasonText),
    onSuccess: invalidate,
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Action failed'),
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load withdrawals.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 40, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {STATUSES.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.pill, statusFilter === s && styles.pillActive]}
              onPress={() => setStatusFilter(s)}
            >
              <Text style={[styles.pillText, statusFilter === s && styles.pillTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={<Text style={styles.empty}>No withdrawal requests found.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.rowBetween}>
              <Text style={styles.id}>{item.withdrawalId}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.amount}>₹{item.amount} • {item.payoutMethod}</Text>
            <Text style={styles.meta}>
              {item.userId?.fullName} ({item.userId?.mobile})
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.modalTitle}>{selected?.withdrawalId}</Text>
              <StatusBadge status={selected?.status} />
            </View>
            <Text style={styles.amount}>₹{selected?.amount} via {selected?.payoutMethod}</Text>
            <Text style={styles.meta}>User: {selected?.userId?.fullName} ({selected?.userId?.mobile})</Text>

            {selected?.status === 'Pending' && (
              <View style={{ gap: 8, marginTop: 14 }}>
                <PrimaryButton title="Approve Withdrawal" onPress={() => approveMut.mutate(selected._id)} />
                <TextInput
                  style={styles.input}
                  placeholder="Rejection reason (if rejecting)"
                  value={reason}
                  onChangeText={setReason}
                />
                <SecondaryButton
                  title="Reject Withdrawal"
                  onPress={() => {
                    if (!reason.trim()) return Alert.alert('Required', 'Enter rejection reason.');
                    return rejectMut.mutate({ id: selected._id, reasonText: reason.trim() });
                  }}
                />
              </View>
            )}

            {(selected?.status === 'Approved' || selected?.status === 'Processing') && (
              <View style={{ gap: 8, marginTop: 14 }}>
                {selected?.status === 'Approved' && (
                  <SecondaryButton title="Mark Processing" onPress={() => processingMut.mutate(selected._id)} />
                )}
                <TextInput
                  style={styles.input}
                  placeholder="UTR / Bank Reference (after actual transfer) *"
                  value={utr}
                  onChangeText={setUtr}
                />
                <PrimaryButton
                  title="Confirm Transfer & Mark Paid"
                  onPress={() => {
                    if (!utr.trim()) return Alert.alert('Required', 'Enter actual UTR/reference first.');
                    return paidMut.mutate({
                      id: selected._id,
                      utrOrReference: utr.trim(),
                      paymentMethod: selected.payoutMethod || 'UPI',
                    });
                  }}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Failure reason (if transfer failed)"
                  value={reason}
                  onChangeText={setReason}
                />
                <SecondaryButton
                  title="Mark Failed"
                  onPress={() => {
                    if (!reason.trim()) return Alert.alert('Required', 'Enter failure reason.');
                    return failMut.mutate({ id: selected._id, reasonText: reason.trim() });
                  }}
                />
              </View>
            )}

            <SecondaryButton title="Close" onPress={() => setSelected(null)} style={{ marginTop: 12 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  err: { color: COLORS.danger, fontSize: 14, fontWeight: '700' },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border },
  pillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  pillText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  pillTextActive: { color: COLORS.white },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  amount: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, fontSize: 13, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
});
