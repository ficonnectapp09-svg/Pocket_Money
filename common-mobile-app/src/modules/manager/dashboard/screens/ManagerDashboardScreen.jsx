import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { managerMobileService } from '../../leads/services/mobileApi';
import BrandLogo from '../../../../components/common/BrandLogo';
import { BalanceCard, DonutChart } from '../../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../../theme/tokens';

export default function ManagerDashboardScreen({ navigation }) {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-dashboard'],
    queryFn: managerMobileService.getDashboard,
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  const stats = [
    { label: 'Total Leads', value: data?.totalLeads ?? 0 },
    { label: 'Pending', value: data?.newAndPending ?? 0 },
    { label: 'Verifying', value: data?.underVerification ?? 0 },
    { label: 'Info Req.', value: data?.infoRequested ?? 0 },
    { label: 'Approved', value: data?.approved ?? 0 },
    { label: 'Rejected', value: data?.rejected ?? 0 },
    { label: 'Duplicate', value: data?.duplicate ?? 0 },
    { label: 'Approval %', value: `${data?.approvalRate ?? 0}%` },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      <View style={styles.header}>
        <BrandLogo darkBackground={false} width={145} height={26} />
        <Text style={styles.welcome}>Welcome Back, Manager</Text>
      </View>

      <BalanceCard
        label="Common Verification Queue"
        amount={data?.newAndPending ?? 0}
        subtitle={`Under Verification: ${data?.underVerification ?? 0} • Info Requested: ${data?.infoRequested ?? 0}`}
        primaryLabel="Open Lead Queue"
        onPrimaryPress={() => navigation.navigate('LeadQueue')}
        secondaryLabel="Activity Log"
        onSecondaryPress={() => navigation.navigate('ManagerActivity')}
      />

      <View style={styles.grid}>
        {stats.map((s) => (
          <View key={s.label} style={styles.card}>
            <Text style={styles.value}>{s.value}</Text>
            <Text style={styles.label}>{s.label}</Text>
          </View>
        ))}
      </View>

      <DonutChart
        title="Verification Performance"
        segments={[
          { label: 'Approved', value: data?.approved ?? 0, color: COLORS.success },
          { label: 'Rejected', value: data?.rejected ?? 0, color: COLORS.danger },
          { label: 'Duplicate', value: data?.duplicate ?? 0, color: COLORS.blue },
          { label: 'Pending', value: data?.newAndPending ?? 0, color: COLORS.yellow },
        ]}
      />

      {data?.leadsByProject?.length ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Project-wise Lead Statistics</Text>
          {data.leadsByProject.map((proj) => (
            <View key={proj._id || proj.projectName} style={styles.projRow}>
              <Text style={styles.projName}>{proj.projectName}</Text>
              <Text style={styles.projMeta}>
                Total: {proj.total} • Approved: {proj.approved} • Pending: {proj.pending}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  header: { marginBottom: 14 },
  welcome: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  card: { width: '23%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  value: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  label: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  sectionCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, marginTop: 14, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
  projRow: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: COLORS.bg },
  projName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  projMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
