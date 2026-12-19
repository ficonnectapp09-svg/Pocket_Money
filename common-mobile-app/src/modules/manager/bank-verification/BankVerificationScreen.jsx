import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck } from 'lucide-react-native';
import { managerMobileService } from '../leads/services/mobileApi';
import { PrimaryButton, SecondaryButton, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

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

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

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
              {t === 'PENDING' ? `Pending (${data?.pending?.length || 0})` : 'History'}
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
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconWrap}>
              <ShieldCheck size={28} color={COLORS.navy} />
            </View>
            <Text style={styles.emptyTitle}>No bank verification requests found.</Text>
            <Text style={styles.emptySub}>
              {tab === 'PENDING'
                ? 'New and updated user bank details awaiting review will appear here.'
                : 'Reviewed bank verification requests will appear in history.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.rowBetween}>
              <Text style={styles.id}>{item.requestId} • {item.requestType === 'BANK_CHANGE' ? 'Bank Change' : 'New Bank'}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.name}>{item.userId?.fullName} ({item.userId?.mobile})</Text>
            <Text style={styles.meta}>
              {item.proposedBankDetails?.bankName} • {item.proposedBankDetails?.accountNumberMasked} • {item.proposedBankDetails?.ifscCode}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={Boolean(selected)} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.modalTitle}>{selected?.requestId}</Text>
              <StatusBadge status={selected?.status} />
            </View>
            <Text style={styles.meta}>User: {selected?.userId?.fullName} ({selected?.userId?.mobile})</Text>

            {selected?.previousBankDetails?.accountNumberMasked ? (
              <View style={styles.box}>
                <Text style={styles.boxLbl}>Previous Verified Bank</Text>
                <Text style={styles.meta}>
                  {selected.previousBankDetails.bankName} • {selected.previousBankDetails.accountNumberMasked} ({selected.previousBankDetails.ifscCode})
                </Text>
              </View>
            ) : null}

            <View style={styles.box}>
              <Text style={styles.boxLbl}>Proposed Bank Details</Text>
              <Text style={styles.meta}>Holder: {selected?.proposedBankDetails?.accountHolderName}</Text>
              <Text style={styles.meta}>
                Bank: {selected?.proposedBankDetails?.bankName} ({selected?.proposedBankDetails?.accountType})
              </Text>
              <Text style={styles.meta}>Account: {selected?.proposedBankDetails?.accountNumberMasked}</Text>
              <Text style={styles.meta}>IFSC: {selected?.proposedBankDetails?.ifscCode}</Text>
              {selected?.proposedBankDetails?.upiId ? (
                <Text style={styles.meta}>UPI: {selected.proposedBankDetails.upiId}</Text>
              ) : null}
            </View>

            {selected?.status === 'Pending Review' && (
              <View style={{ gap: 8, marginTop: 12 }}>
                <PrimaryButton
                  title={approveMut.isPending ? 'Approving...' : 'Approve Bank Details'}
                  disabled={approveMut.isPending}
                  onPress={() => approveMut.mutate(selected._id)}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Mandatory rejection reason (if rejecting)"
                  value={reason}
                  onChangeText={setReason}
                />
                <SecondaryButton
                  title={rejectMut.isPending ? 'Rejecting...' : 'Reject Request'}
                  disabled={rejectMut.isPending}
                  onPress={() => {
                    if (!reason.trim()) return Alert.alert('Required', 'Please enter a rejection reason.');
                    return rejectMut.mutate({ id: selected._id, reasonText: reason.trim() });
                  }}
                />
              </View>
            )}

            <SecondaryButton title="Close" onPress={() => setSelected(null)} style={{ marginTop: 10 }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 4, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: RADIUS.sm },
  tabActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.yellow },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  id: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 4 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  emptyBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emptyIconWrap: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy, textAlign: 'center' },
  emptySub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 18 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  box: { backgroundColor: COLORS.bg, borderRadius: RADIUS.md, padding: 12, marginTop: 10 },
  boxLbl: { fontSize: 11, fontWeight: '800', color: COLORS.blue, textTransform: 'uppercase', marginBottom: 4 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, fontSize: 13, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
});
