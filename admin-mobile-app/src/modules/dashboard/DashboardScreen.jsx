import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  Users,
  ClipboardList,
  CheckCircle2,
  Award,
  FolderTree,
  Briefcase,
  UserCheck,
  Banknote,
  LogOut,
} from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';
import { BalanceCard, DonutChart, PrimaryButton, SecondaryButton, StatusBadge } from '../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function DashboardScreen({ navigation }) {
  const { logout } = useAuth();
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-dashboard'],
    queryFn: adminService.getDashboard,
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;
  if (isError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to load dashboard.</Text>
        <View style={styles.errorActions}>
          <PrimaryButton title="Retry" onPress={() => refetch()} style={{ minWidth: 120 }} />
          <SecondaryButton title="Sign Out" onPress={logout} style={{ minWidth: 120 }} />
        </View>
      </View>
    );
  }

  const kpis = [
    { label: 'Total Users', value: data?.users?.total ?? 0, icon: Users, route: 'Users', params: { initialStatus: 'ALL' } },
    { label: 'Active Users', value: data?.users?.active ?? 0, icon: UserCheck, route: 'Users', params: { initialStatus: 'ACTIVE' } },
    { label: 'Total Leads', value: data?.leads?.total ?? 0, icon: ClipboardList, route: 'Leads', params: { initialStatus: 'ALL' } },
    { label: 'Pending Leads', value: data?.leads?.pending ?? 0, icon: ClipboardList, route: 'Leads', params: { initialStatus: 'Pending' } },
    { label: 'Approved Leads', value: data?.leads?.approved ?? 0, icon: CheckCircle2, route: 'Leads', params: { initialStatus: 'Approved' } },
    { label: 'Total Rewards', value: `₹${data?.wallets?.totalEarned ?? 0}`, icon: Award, route: 'WalletOverview', params: {} },
  ];

  const shortcuts = [
    { label: 'Categories', icon: FolderTree, route: 'Categories' },
    { label: 'Projects', icon: Briefcase, route: 'ProjectsTab' },
    { label: 'Rewards', icon: Award, route: 'Rewards' },
    { label: 'Leads', icon: ClipboardList, route: 'LeadsTab' },
    { label: 'Users', icon: Users, route: 'Users' },
    { label: 'Withdrawals', icon: Banknote, route: 'FinanceTab' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      {/* Top Welcome Header */}
      <View style={styles.topHeader}>
        <View>
          <BrandLogo darkBackground={false} width={150} height={28} />
          <Text style={styles.welcomeText}>Welcome back, Super Admin</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconCircle} onPress={() => navigation.navigate('Notifications')}>
            <Bell size={18} color={COLORS.navy} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconCircle} onPress={logout}>
            <LogOut size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Primary Banking Balance Card */}
      <BalanceCard
        label="Platform Wallet Liquidity"
        amount={data?.wallets?.availableBalance ?? 0}
        subtitle={`Pending Withdrawals: ${data?.withdrawals?.pending ?? 0} • Paid: ₹${data?.withdrawals?.paidAmount ?? 0}`}
        primaryLabel="Review Withdrawals"
        onPrimaryPress={() => navigation.navigate('FinanceTab')}
        secondaryLabel="Manager Status"
        onSecondaryPress={() => navigation.navigate('Manager')}
      />

      {/* Clickable KPI Cards */}
      <View style={styles.kpiGrid}>
        {kpis.map(({ label, value, icon: Icon, route, params }) => (
          <TouchableOpacity
            key={label}
            activeOpacity={0.8}
            style={styles.kpiCard}
            onPress={() => navigation.navigate(route, params)}
          >
            <View style={styles.kpiIconWrap}>
              <Icon size={16} color={COLORS.navy} />
            </View>
            <Text style={styles.kpiValue}>{value}</Text>
            <Text style={styles.kpiLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Donut Chart Analytics */}
      <DonutChart
        title="Lead Verification Breakdown"
        segments={[
          { label: 'Approved', value: data?.leads?.approved ?? 0, color: COLORS.success },
          { label: 'Pending', value: data?.leads?.pending ?? 0, color: COLORS.yellow },
          { label: 'Rejected', value: data?.leads?.rejected ?? 0, color: COLORS.danger },
          { label: 'Duplicate', value: data?.leads?.duplicate ?? 0, color: COLORS.blue },
        ]}
      />

      {/* Soft Mint Quick Actions Grid */}
      <View style={styles.mintSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.shortcutGrid}>
          {shortcuts.map(({ label, icon: Icon, route }) => (
            <TouchableOpacity key={label} style={styles.shortcutItem} onPress={() => navigation.navigate(route)}>
              <View style={styles.shortcutIcon}>
                <Icon size={18} color={COLORS.navy} />
              </View>
              <Text style={styles.shortcutLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Leads */}
      <View style={styles.activityCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Leads</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Leads', { initialStatus: 'ALL' })}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        {!(data?.recentLeads || []).length ? (
          <Text style={styles.emptyLeads}>No leads submitted yet.</Text>
        ) : (
          (data?.recentLeads || []).slice(0, 10).map((lead) => (
            <TouchableOpacity
              key={lead._id}
              activeOpacity={0.8}
              style={styles.activityRow}
              onPress={() => navigation.navigate('Leads', { initialSearch: lead.leadId })}
            >
              <View style={styles.activityDot}>
                <ClipboardList size={14} color={COLORS.navy} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.leadCode}>{lead.leadId}</Text>
                <Text style={styles.activityTitle}>
                  {lead.customer?.fullName} • {lead.projectId?.name || 'Project'}
                </Text>
                <Text style={styles.activityMeta}>
                  Referred By: {lead.userId?.fullName || '—'} • ₹{lead.rewardSnapshot?.amount ?? 0}
                  {lead.rewardCredited ? ' (Credited)' : ''}
                </Text>
              </View>
              <StatusBadge status={lead.status} />
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  welcomeText: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  headerIcons: { flexDirection: 'row', gap: 8 },
  iconCircle: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginVertical: 16 },
  kpiCard: { width: '48.4%', backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  kpiIconWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: COLORS.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  kpiValue: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  kpiLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  mintSection: { backgroundColor: COLORS.mint, borderRadius: RADIUS.lg, padding: 16, marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shortcutItem: { width: '31%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  shortcutIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  shortcutLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textPrimary },
  activityCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginTop: 16, borderWidth: 1, borderColor: COLORS.border },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  activityDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  activityTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  activityMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  viewAllText: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  leadCode: { fontSize: 11, fontWeight: '700', color: COLORS.blue },
  emptyLeads: { fontSize: 12, color: COLORS.textSecondary, paddingVertical: 14, textAlign: 'center' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errorText: { marginBottom: 16, fontSize: 15, fontWeight: '700', color: COLORS.danger, textAlign: 'center' },
  errorActions: { flexDirection: 'row', gap: 12 },
});
