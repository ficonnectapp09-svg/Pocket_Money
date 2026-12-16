import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function ReportsScreen() {
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-reports'],
    queryFn: adminService.getFinancialReport,
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.err}>Failed to load financial reports.</Text>
      </View>
    );
  }

  const wallet = data?.walletSummary || {};
  const leads = data?.leadSummary || {};
  const withdrawals = data?.withdrawalSummary || {};

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Financial & Payout Summary</Text>
        <Text style={styles.heroAmt}>₹{Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}</Text>
        <Text style={styles.heroSub}>Total Rewards Credited Across Platform</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Wallet Balances</Text>
        <Text style={styles.row}>Available Balances: ₹{Number(wallet.totalAvailable ?? 0).toLocaleString('en-IN')}</Text>
        <Text style={styles.row}>Reserved Withdrawals: ₹{Number(wallet.totalReserved ?? 0).toLocaleString('en-IN')}</Text>
        <Text style={styles.row}>Total Withdrawn / Paid: ₹{Number(wallet.totalWithdrawn ?? 0).toLocaleString('en-IN')}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Lead Performance</Text>
        <Text style={styles.row}>Total Leads: {leads.total ?? 0}</Text>
        <Text style={styles.row}>Approved Leads: {leads.approved ?? 0}</Text>
        <Text style={styles.row}>Pending / Queue: {leads.pending ?? 0}</Text>
        <Text style={styles.row}>Rejected / Duplicate: {(leads.rejected ?? 0) + (leads.duplicate ?? 0)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Withdrawal Summary</Text>
        <Text style={styles.row}>Pending Requests: {withdrawals.pendingCount ?? 0}</Text>
        <Text style={styles.row}>Paid Count: {withdrawals.paidCount ?? 0}</Text>
        <Text style={styles.row}>Total Paid Amount: ₹{Number(withdrawals.paidAmount ?? 0).toLocaleString('en-IN')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  err: { color: COLORS.danger, fontWeight: '700' },
  heroCard: { backgroundColor: COLORS.navy, borderRadius: RADIUS.xl, padding: 20, marginBottom: 14 },
  heroTitle: { fontSize: 12, color: COLORS.yellow, fontWeight: '700', textTransform: 'uppercase' },
  heroAmt: { fontSize: 28, fontWeight: '800', color: COLORS.white, marginTop: 6 },
  heroSub: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  sec: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
  row: { fontSize: 13, color: COLORS.textPrimary, paddingVertical: 4 },
});
