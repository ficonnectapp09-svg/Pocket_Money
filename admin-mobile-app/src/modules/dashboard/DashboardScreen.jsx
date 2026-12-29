import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Award,
  Banknote,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  ShieldAlert,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react-native';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import DashboardHeader from '../../components/common/DashboardHeader';
import {
  BalanceCard,
  DonutChart,
  ErrorState,
  SectionHeader,
  SkeletonList,
  StatusBadge,
} from '../../components/common/ExecutiveUI';
import { COLORS, RADIUS } from '../../theme/tokens';

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-dashboard'],
    queryFn: adminService.getDashboard,
  });

  if (isLoading) return <SkeletonList count={5} />;
  if (isError) {
    return <ErrorState message="Unable to load Executive Pro dashboard." onRetry={refetch} />;
  }

  const bentoKpis = [
    { label: 'Total Users', value: data?.users?.total ?? 0, icon: Users, route: 'Users', params: { initialStatus: 'ALL' } },
    { label: 'Active Users', value: data?.users?.active ?? 0, icon: UserCheck, route: 'Users', params: { initialStatus: 'ACTIVE' } },
    { label: 'Total Leads', value: data?.leads?.total ?? 0, icon: ClipboardList, route: 'Leads', params: { initialStatus: 'ALL' } },
    { label: 'Pending Leads', value: data?.leads?.pending ?? 0, icon: AlertTriangle, route: 'Leads', params: { initialStatus: 'Pending' } },
    { label: 'Approved Leads', value: data?.leads?.approved ?? 0, icon: CheckCircle2, route: 'Leads', params: { initialStatus: 'Approved' } },
    { label: 'Rewards Paid', value: `₹${Number(data?.wallets?.totalEarned ?? 0).toLocaleString('en-IN')}`, icon: Award, route: 'WalletOverview', params: {} },
  ];

  const shortcuts = [
    { label: 'Leads', icon: ClipboardList, route: 'LeadsTab' },
    { label: 'Withdrawals', icon: Banknote, route: 'FinanceTab' },
    { label: 'Users', icon: Users, route: 'UsersTab' },
    { label: 'Manager', icon: UserCheck, route: 'Manager' },
    { label: 'Projects', icon: Briefcase, route: 'Projects' },
    { label: 'Audit Logs', icon: ShieldAlert, route: 'AuditLogs' },
  ];

  const recentLeads = data?.recentLeads || [];
  const pendingWithdrawals = data?.withdrawals?.pending ?? 0;
  const pendingLeads = data?.leads?.pending ?? 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 28 }}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
    >
      {/* 1. Executive Workspace Header */}
      <DashboardHeader
        name={user?.fullName || 'Super Admin'}
        subtitle="Executive financial & operational control"
        onNotificationsPress={() => navigation.navigate('Notifications')}
        onProfilePress={() => navigation.navigate('Settings')}
        onLogoutPress={logout}
      />

      {/* 2. Financial Overview */}
      <BalanceCard
        label="Platform Wallet Liquidity"
        amount={data?.wallets?.availableBalance ?? 0}
        subtitle={`Pending Withdrawals: ${pendingWithdrawals} • Total Paid: ₹${Number(
          data?.withdrawals?.paidAmount ?? 0
        ).toLocaleString('en-IN')}`}
        primaryLabel="Review Withdrawals"
        onPrimaryPress={() => navigation.navigate('FinanceTab')}
        secondaryLabel="Wallets & Ledger"
        onSecondaryPress={() => navigation.navigate('WalletOverview')}
      />

      {/* 3. Action-Required Strip */}
      <View style={styles.actionStrip}>
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => navigation.navigate('FinanceTab', { initialStatus: 'Pending' })}
        >
          <Banknote size={16} color={COLORS.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.actionVal}>{pendingWithdrawals} Pending</Text>
            <Text style={styles.actionLbl}>Withdrawals</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.actionDivider} />
        <TouchableOpacity
          style={styles.actionItem}
          onPress={() => navigation.navigate('Leads', { initialStatus: 'Pending' })}
        >
          <ClipboardList size={16} color={COLORS.accent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.actionVal}>{pendingLeads} Pending</Text>
            <Text style={styles.actionLbl}>Lead Reviews</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 4. Business Performance Bento Grid */}
      <SectionHeader title="Business Performance" actionLabel="Reports" onActionPress={() => navigation.navigate('Reports')} />
      <View style={styles.bentoGrid}>
        {bentoKpis.map(({ label, value, icon: Icon, route, params }) => (
          <TouchableOpacity
            key={label}
            activeOpacity={0.82}
            style={styles.bentoCard}
            onPress={() => navigation.navigate(route, params)}
          >
            <View style={styles.bentoTop}>
              <View style={styles.bentoIcon}>
                <Icon size={15} color={COLORS.accent} />
              </View>
              <Text style={styles.bentoValue}>{value}</Text>
            </View>
            <Text style={styles.bentoLabel}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 5. Lead Analytics */}
      <DonutChart
        title="Lead Verification Analytics"
        segments={[
          { label: 'Approved', value: data?.leads?.approved ?? 0, color: COLORS.success },
          { label: 'Pending', value: data?.leads?.pending ?? 0, color: COLORS.warning },
          { label: 'Rejected', value: data?.leads?.rejected ?? 0, color: COLORS.danger },
          { label: 'Duplicate', value: data?.leads?.duplicate ?? 0, color: COLORS.accent },
        ]}
      />

      {/* 6. Management Shortcuts */}
      <SectionHeader title="Management Shortcuts" actionLabel="All Modules" onActionPress={() => navigation.navigate('MoreTab')} />
      <View style={styles.shortcutGrid}>
        {shortcuts.map(({ label, icon: Icon, route }) => (
          <TouchableOpacity key={label} style={styles.shortcutCard} onPress={() => navigation.navigate(route)}>
            <View style={styles.shortcutIcon}>
              <Icon size={17} color={COLORS.primary} />
            </View>
            <Text style={styles.shortcutLabel} numberOfLines={1}>
              {label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 7. Recent Leads */}
      <SectionHeader title="Recent Leads" actionLabel="View All" onActionPress={() => navigation.navigate('Leads')} />
      <View style={styles.listCard}>
        {recentLeads.length === 0 ? (
          <Text style={styles.emptyText}>No recent leads recorded.</Text>
        ) : (
          recentLeads.slice(0, 6).map((lead) => (
            <TouchableOpacity
              key={lead._id}
              style={styles.leadRow}
              onPress={() => navigation.navigate('Leads', { initialSearch: lead.leadId })}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.leadId}>
                  {lead.leadId} • {lead.customer?.fullName || 'Customer'}
                </Text>
                <Text style={styles.leadMeta} numberOfLines={1}>
                  {lead.projectId?.name || 'Project'} • By {lead.userId?.fullName || 'Partner'}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <StatusBadge status={lead.status} />
                <Text style={styles.leadReward}>₹{lead.rewardSnapshot?.amount ?? 0}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  actionStrip: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  actionItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  actionDivider: { width: 1, height: 28, backgroundColor: COLORS.border, marginHorizontal: 8 },
  actionVal: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  actionLbl: { fontSize: 11, color: COLORS.textSecondary },
  bentoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  bentoCard: {
    width: '48.4%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bentoTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  bentoIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoValue: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  bentoLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  shortcutCard: {
    width: '31.2%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  shortcutIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  shortcutLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textPrimary },
  listCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
    gap: 10,
  },
  leadId: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  leadMeta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  leadReward: { fontSize: 12, fontWeight: '800', color: COLORS.accent },
  emptyText: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 14 },
});
