import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react-native';
import { managerMobileService } from '../leads/services/mobileApi';
import {
  MgrEmptyState,
  MgrInput,
  MgrPrimaryButton,
  MgrSecondaryButton,
  MgrSkeletonList,
  MgrStatusBadge,
} from '../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../theme/managerTokens';

export default function BankVerificationScreen() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('PENDING');
  const [selected, setSelected] = useState(null);
  const [reason, setReason] = useState('');

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-bank-verifications'],
    queryFn: managerMobileService.getBankVerifications,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['common-mgr-bank-verifications'] });
    setSelected(null);
    setReason('');
  };

  const approveMut = useMutation({
    mutationFn: managerMobileService.approveBankVerification,
    onSuccess: () => {
      invalidate();
      Alert.alert('Verified', 'Bank details approved and activated.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Approval failed'),
  });

  const rejectMut = useMutation({
    mutationFn: ({ id, reasonText }) => managerMobileService.rejectBankVerification(id, reasonText),
    onSuccess: () => {
      invalidate();
      Alert.alert('Rejected', 'Bank verification request rejected.');
    },
    onError: (e) => Alert.alert('Error', e?.response?.data?.message || 'Rejection failed'),
  });

  if (isLoading) return <MgrSkeletonList count={4} />;

  const items = tab === 'PENDING' ? data?.pending || [] : data?.history || [];

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {['PENDING', 'HISTORY'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'PENDING' ? `Pending (${data?.pending?.length || 0})` : `History (${data?.history?.length || 0})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i._id}
        onRefresh={refetch}
        refreshing={isRefetching}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        ListEmptyComponent={
          <MgrEmptyState
            title="No bank verification requests"
            subtitle={
              tab === 'PENDING'
                ? 'New and updated user bank details awaiting review will appear here.'
                : 'Reviewed bank verification requests will appear in history.'
            }
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.rowBetween}>
              <Text style={styles.id}>
                {item.requestId} • {item.requestType === 'BANK_CHANGE' ? 'Bank Change' : 'New Bank'}
              </Text>
              <MgrStatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>
              {item.userId?.fullName} ({item.userId?.mobile})
            </Text>
            <Text style={styles.meta}>
              {item.proposedBankDetails?.bankName} • {item.proposedBankDetails?.accountNumberMasked} •{' '}
              {item.proposedBankDetails?.ifscCode}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={18} color={MGR_COLORS.accent} />
                <Text style={styles.modalTitle}>{selected?.requestId}</Text>
              </View>
              <MgrStatusBadge status={selected?.status} />
            </View>

            <Text style={styles.name}>{selected?.userId?.fullName}</Text>
            <Text style={styles.meta}>Holder: {selected?.proposedBankDetails?.accountHolderName}</Text>
            <Text style={styles.meta}>Bank: {selected?.proposedBankDetails?.bankName}</Text>
            <Text style={styles.meta}>Account: {selected?.proposedBankDetails?.accountNumberMasked}</Text>
            <Text style={styles.meta}>IFSC: {selected?.proposedBankDetails?.ifscCode}</Text>
            <Text style={styles.meta}>UPI: {selected?.proposedBankDetails?.upiId || 'Not provided'}</Text>

            {selected?.status === 'PENDING' && (
              <View style={{ marginTop: 14 }}>
                <MgrPrimaryButton
                  title="Approve & Verify Bank"
                  loading={approveMut.isPending}
                  onPress={() => approveMut.mutate(selected._id)}
                />
                <MgrInput
                  label="Rejection Reason (required if rejecting)"
                  placeholder="Enter review remarks..."
                  value={reason}
                  onChangeText={setReason}
                  style={{ marginTop: 12 }}
                />
                <MgrSecondaryButton
                  title="Reject Request"
                  onPress={() => {
                    if (!reason.trim()) return Alert.alert('Required', 'Enter rejection reason.');
                    return rejectMut.mutate({ id: selected._id, reasonText: reason.trim() });
                  }}
                />
              </View>
            )}

            <MgrSecondaryButton title="Close" onPress={() => setSelected(null)} style={{ marginTop: 10 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 16 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: MGR_RADIUS.md,
    backgroundColor: MGR_COLORS.surface,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: MGR_COLORS.accent, borderColor: MGR_COLORS.accent },
  tabText: { fontSize: 13, fontWeight: '700', color: MGR_COLORS.textPrimary },
  tabTextActive: { color: MGR_COLORS.white },
  card: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.accent },
  name: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.textPrimary, marginTop: 6 },
  meta: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 4 },
  modalBg: { flex: 1, backgroundColor: 'rgba(28, 25, 23, 0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: MGR_COLORS.surface, borderRadius: MGR_RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
});
