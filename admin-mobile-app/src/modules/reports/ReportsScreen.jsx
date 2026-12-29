import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import { ErrorState, SkeletonList } from '../../components/common/ExecutiveUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function ReportsScreen() {
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-reports'],
    queryFn: adminService.getFinancialReport,
  });

  if (isLoading) return <SkeletonList count={4} />;
  if (isError) return <ErrorState message="Failed to load financial reports." onRetry={refetch} />;

  const wallet = data?.walletSummary || {};
  const leads = data?.leadSummary || {};
  const withdrawals = data?.withdrawalSummary || {};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Executive Financial Summary</Text>
        <Text style={styles.heroAmt}>₹{Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}</Text>
        <Text style={styles.heroSub}>Total Rewards Credited Across Platform</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Wallet Balances</Text>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Available Balances</Text>
          <Text style={styles.v}>₹{Number(wallet.totalAvailable ?? 0).toLocaleString('en-IN')}</Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Reserved Withdrawals</Text>
          <Text style={styles.v}>₹{Number(wallet.totalReserved ?? 0).toLocaleString('en-IN')}</Text>
        </View>
        <View style={[styles.kvRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.k}>Total Paid</Text>
          <Text style={styles.v}>₹{Number(wallet.totalWithdrawn ?? 0).toLocaleString('en-IN')}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Lead Performance</Text>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Total Leads</Text>
          <Text style={styles.v}>{leads.total ?? 0}</Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Approved Leads</Text>
          <Text style={[styles.v, { color: COLORS.success }]}>{leads.approved ?? 0}</Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Pending / Queue</Text>
          <Text style={[styles.v, { color: COLORS.warning }]}>{leads.pending ?? 0}</Text>
        </View>
        <View style={[styles.kvRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.k}>Rejected / Duplicate</Text>
          <Text style={[styles.v, { color: COLORS.danger }]}>{(leads.rejected ?? 0) + (leads.duplicate ?? 0)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sec}>Withdrawal Summary</Text>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Pending Requests</Text>
          <Text style={styles.v}>{withdrawals.pendingCount ?? 0}</Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.k}>Paid Count</Text>
          <Text style={styles.v}>{withdrawals.paidCount ?? 0}</Text>
        </View>
        <View style={[styles.kvRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.k}>Total Paid Amount</Text>
          <Text style={[styles.v, { color: COLORS.accent }]}>
            ₹{Number(withdrawals.paidAmount ?? 0).toLocaleString('en-IN')}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  heroCard: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: 20, marginBottom: 14 },
  heroTitle: { fontSize: 11, color: '#93C5FD', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.7 },
  heroAmt: { fontSize: 30, fontWeight: '800', color: COLORS.white, marginTop: 6 },
  heroSub: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sec: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 10 },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  k: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  v: { fontSize: 13, color: COLORS.textPrimary, fontWeight: '800' },
});
