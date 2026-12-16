import React, { useMemo, useState } from 'react';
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
import { adminService } from '../../services/adminService';
import { PrimaryButton, SecondaryButton } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function WalletOverviewScreen() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('WALLETS');
  const [adjustModal, setAdjustModal] = useState(false);
  const [adjForm, setAdjForm] = useState({ userId: '', type: 'CREDIT', amount: '', reason: '' });

  const walletsQuery = useQuery({
    queryKey: ['admin-mobile-wallets'],
    queryFn: () => adminService.getWalletOverview({ limit: 100 }),
  });

  const ledgerQuery = useQuery({
    queryKey: ['admin-mobile-ledger'],
    queryFn: () => adminService.getLedgerTransactions({ limit: 100 }),
  });

  const wallets = useMemo(
    () => (Array.isArray(walletsQuery.data) ? walletsQuery.data : walletsQuery.data?.items || []),
    [walletsQuery.data]
  );

  const txns = useMemo(
    () => (Array.isArray(ledgerQuery.data) ? ledgerQuery.data : ledgerQuery.data?.items || []),
    [ledgerQuery.data]
  );

  const totals = useMemo(() => {
    return wallets.reduce(
      (acc, w) => ({
        available: acc.available + Number(w.availableBalance || 0),
        earned: acc.earned + Number(w.totalEarned || 0),
        withdrawn: acc.withdrawn + Number(w.totalWithdrawn || 0),
      }),
      { available: 0, earned: 0, withdrawn: 0 }
    );
  }, [wallets]);

  const adjMutation = useMutation({
    mutationFn: adminService.adjustWallet,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-mobile-wallets'] });
      qc.invalidateQueries({ queryKey: ['admin-mobile-ledger'] });
      setAdjustModal(false);
      setAdjForm({ userId: '', type: 'CREDIT', amount: '', reason: '' });
      Alert.alert('Ledger Updated', 'Authorized wallet adjustment recorded.');
    },
    onError: (err) => Alert.alert('Error', err?.response?.data?.message || 'Adjustment failed'),
  });

  if (walletsQuery.isLoading) {
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.sumLbl}>Total Available Wallet Balances</Text>
        <Text style={styles.sumVal}>₹{totals.available.toLocaleString('en-IN')}</Text>
        <Text style={styles.sumSub}>
          Earned: ₹{totals.earned.toLocaleString('en-IN')} • Paid: ₹{totals.withdrawn.toLocaleString('en-IN')}
        </Text>
      </View>

      <View style={styles.tabs}>
        {['WALLETS', 'LEDGER'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t === 'WALLETS' ? 'User Wallets' : 'Ledger'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'WALLETS' ? (
        <FlatList
          data={wallets}
          keyExtractor={(i) => i._id}
          onRefresh={() => walletsQuery.refetch()}
          refreshing={walletsQuery.isRefetching}
          ListEmptyComponent={<Text style={styles.empty}>No user wallets found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.name}>{item.userId?.fullName || 'User'}</Text>
                <Text style={styles.amt}>₹{item.availableBalance ?? 0}</Text>
              </View>
              <Text style={styles.meta}>
                {item.userId?.mobile || '—'} • Earned: ₹{item.totalEarned ?? 0} • Withdrawn: ₹{item.totalWithdrawn ?? 0}
              </Text>
              <TouchableOpacity
                style={styles.adjLink}
                onPress={() => {
                  setAdjForm({ userId: item.userId?._id || item.userId, type: 'CREDIT', amount: '', reason: '' });
                  setAdjustModal(true);
                }}
              >
                <Text style={styles.adjLinkText}>Authorized Adjustment →</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={txns}
          keyExtractor={(i) => i._id}
          onRefresh={() => ledgerQuery.refetch()}
          refreshing={ledgerQuery.isRefetching}
          ListEmptyComponent={<Text style={styles.empty}>No ledger transactions found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.txnType}>{item.type}</Text>
                <Text style={styles.amt}>₹{item.amount}</Text>
              </View>
              <Text style={styles.meta}>{item.userId?.fullName || 'User'} • {item.description || item.referenceId}</Text>
              <Text style={styles.meta}>{new Date(item.createdAt).toLocaleString('en-IN')}</Text>
            </View>
          )}
        />
      )}

      <Modal visible={adjustModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Authorized Wallet Adjustment</Text>
            <View style={styles.typeRow}>
              {['CREDIT', 'DEBIT'].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeBtn, adjForm.type === t && styles.typeBtnActive]}
                  onPress={() => setAdjForm((f) => ({ ...f, type: t }))}
                >
                  <Text style={[styles.typeText, adjForm.type === t && styles.typeTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Amount (INR)"
              keyboardType="numeric"
              value={adjForm.amount}
              onChangeText={(v) => setAdjForm((f) => ({ ...f, amount: v }))}
            />
            <TextInput
              style={styles.input}
              placeholder="Mandatory Audit Reason *"
              value={adjForm.reason}
              onChangeText={(v) => setAdjForm((f) => ({ ...f, reason: v }))}
            />
            <View style={styles.modalBtns}>
              <SecondaryButton title="Cancel" onPress={() => setAdjustModal(false)} style={{ flex: 1 }} />
              <PrimaryButton
                title={adjMutation.isPending ? 'Saving...' : 'Submit'}
                disabled={adjMutation.isPending}
                onPress={() => {
                  if (!Number(adjForm.amount) || !adjForm.reason.trim()) {
                    Alert.alert('Validation', 'Amount and reason are required.');
                    return;
                  }
                  adjMutation.mutate({
                    userId: adjForm.userId,
                    type: adjForm.type,
                    amount: Number(adjForm.amount),
                    reason: adjForm.reason.trim(),
                  });
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  summaryCard: { backgroundColor: COLORS.navy, borderRadius: RADIUS.xl, padding: 18, marginBottom: 12 },
  sumLbl: { fontSize: 12, color: '#CBD5E1' },
  sumVal: { fontSize: 26, fontWeight: '800', color: COLORS.white, marginTop: 4 },
  sumSub: { fontSize: 12, color: COLORS.yellow, marginTop: 6, fontWeight: '600' },
  tabs: { flexDirection: 'row', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 4, borderWidth: 1, borderColor: COLORS.border, marginBottom: 12 },
  tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: RADIUS.sm },
  tabActive: { backgroundColor: COLORS.navy },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.yellow },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  txnType: { fontSize: 12, fontWeight: '800', color: COLORS.blue },
  amt: { fontSize: 16, fontWeight: '800', color: COLORS.success },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  adjLink: { marginTop: 8 },
  adjLinkText: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  empty: { textAlign: 'center', color: COLORS.textSecondary, marginTop: 40 },
  modalBg: { flex: 1, backgroundColor: 'rgba(8,43,80,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginBottom: 12 },
  typeRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  typeBtn: { flex: 1, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingVertical: 10, alignItems: 'center' },
  typeBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  typeText: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  typeTextActive: { color: COLORS.yellow },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 10, marginBottom: 10, fontSize: 14, color: COLORS.textPrimary, backgroundColor: COLORS.bg },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
});
