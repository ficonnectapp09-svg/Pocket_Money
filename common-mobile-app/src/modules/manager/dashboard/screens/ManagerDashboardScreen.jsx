import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShieldCheck,
  User,
} from 'lucide-react-native';
import { managerMobileService } from '../../leads/services/mobileApi';
import { useAuth } from '../../../../context/AuthContext';
import DashboardHeader from '../../../../components/common/DashboardHeader';
import {
  BalanceCard,
  DonutChart,
  PrimaryButton,
  StatusBadge,
} from '../../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../../theme/tokens';

const RECENT_FILTERS = ['ALL', 'Pending', 'Approved', 'Rejected'];

export default function ManagerDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [recentFilter, setRecentFilter] = useState('ALL');

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['common-mgr-dashboard'],
    queryFn: managerMobileService.getDashboard,
  });

  const recentLeads = useMemo(() => {
    const list = data?.recentLeads || [];
    if (recentFilter === 'ALL') return list;
    if (recentFilter === 'Pending') {
      return list.filter((l) =>
        ['Pending', 'Pending Assignment', 'Submitted', 'Under Verification'].includes(l.status)
      );
    }
    return list.filter((l) => l.status === recentFilter);
  }, [data?.recentLeads, recentFilter]);

  if (isLoading) {
    return <ActivityIndicator style={{ marginTop: 48 }} size="large" color={COLORS.navy} />;
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Unable to load manager dashboard.</Text>
        <PrimaryButton title="Retry" onPress={() => refetch()} style={{ marginTop: 12 }} />
      </View>
    );
  }

  const stats = [
    { label: 'Total Leads', value: data?.totalLeads ?? 0, route: 'LeadQueue' },
    { label: 'Pending', value: data?.newAndPending ?? 0, route: 'LeadQueue' },
    { label: 'Verifying', value: data?.underVerification ?? 0, route: 'LeadQueue' },
    { label: 'Approved', value: data?.approved ?? 0, route: 'LeadQueue' },
    { label: 'Rejected', value: data?.rejected ?? 0, route: 'LeadQueue' },
    { label: 'Duplicate', value: data?.duplicate ?? 0, route: 'LeadQueue' },
    { label: 'Total Users', value: data?.totalUsers ?? 0, route: 'LeadQueue' },
    { label: 'Active Projects', value: data?.activeProjects ?? 0, route: 'LeadQueue' },
  ];

  const quickActions = [
    { label: 'All Leads', icon: ClipboardList, route: 'LeadQueue' },
    { label: 'Pending', icon: Clock, route: 'LeadQueue' },
    { label: 'Bank Verify', icon: ShieldCheck, route: 'BankVerification' },
    { label: 'Activities', icon: Activity, route: 'ManagerActivity' },
    { label: 'Profile', icon: User, route: 'ManagerProfile' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        <DashboardHeader
          name={user?.fullName || 'Manager'}
          subtitle="Here's your business overview"
          unreadCount={data?.unreadNotificationsCount ?? 0}
          onNotificationsPress={() => navigation.navigate('Notifications')}
          onProfilePress={() => navigation.navigate('ManagerProfile')}
        />

        <BalanceCard
          label="Common Verification Queue"
          amount={data?.newAndPending ?? 0}
          subtitle={`Under Verification: ${data?.underVerification ?? 0} • Info Requested: ${data?.infoRequested ?? 0}`}
          primaryLabel="Open Lead Queue"
          onPrimaryPress={() => navigation.navigate('LeadQueue')}
          secondaryLabel="Activity Log"
          onSecondaryPress={() => navigation.navigate('ManagerActivity')}
        />

        {/* Tappable Statistics Grid */}
        <View style={styles.grid}>
          {stats.map((s) => (
            <TouchableOpacity
              key={s.label}
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(s.route)}
            >
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.mintSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickRow}>
            {quickActions.map(({ label, icon: Icon, route }) => (
              <TouchableOpacity
                key={label}
                style={styles.quickItem}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(route)}
              >
                <View style={styles.quickIcon}>
                  <Icon size={17} color={COLORS.navy} />
                </View>
                <Text style={styles.quickLabel} numberOfLines={1}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recently Added Leads */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recently Added Leads</Text>
            <TouchableOpacity onPress={() => navigation.navigate('LeadQueue')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 10 }}
            contentContainerStyle={{ gap: 8 }}
          >
            {RECENT_FILTERS.map((f) => {
              const active = recentFilter === f;
              return (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setRecentFilter(f)}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>{f}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {recentLeads.length ? (
            recentLeads.map((lead) => (
              <TouchableOpacity
                key={lead._id}
                style={styles.leadCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate('LeadDetailVerify', { id: lead._id })}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.leadCode}>{lead.leadId}</Text>
                  <StatusBadge status={lead.status} />
                </View>
                <Text style={styles.leadCustomer}>
                  {lead.customer?.fullName || 'Customer'} • {lead.customer?.mobile || '—'}
                </Text>
                <Text style={styles.leadMeta}>
                  Project: {lead.projectId?.name || '—'} • Reward: ₹{lead.rewardSnapshot?.amount ?? 0}
                </Text>
                <View style={styles.rowBetween}>
                  <Text style={styles.leadReferrer}>
                    By: {lead.userId?.fullName || '—'} ({lead.userId?.userId || '—'})
                  </Text>
                  <Text style={styles.leadDate}>
                    {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent leads in this filter.</Text>
          )}
        </View>

        <DonutChart
          title="Lead Status Overview"
          segments={[
            { label: 'Approved', value: data?.approved ?? 0, color: COLORS.success },
            { label: 'Rejected', value: data?.rejected ?? 0, color: COLORS.danger },
            { label: 'Duplicate', value: data?.duplicate ?? 0, color: COLORS.blue },
            { label: 'Pending', value: data?.newAndPending ?? 0, color: COLORS.yellow },
          ]}
        />

        {/* Project Performance */}
        {data?.leadsByProject?.length ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Project Performance</Text>
            {data.leadsByProject.map((proj) => (
              <View key={proj._id || proj.projectName} style={styles.listRow}>
                <Text style={styles.rowTitle}>{proj.projectName}</Text>
                <Text style={styles.rowMeta}>
                  Total: {proj.total} • Pending: {proj.pending} • Approved: {proj.approved}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Recent Activities */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ManagerActivity')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {data?.recentActivity?.length ? (
            data.recentActivity.slice(0, 5).map((log) => (
              <View key={log._id} style={styles.listRow}>
                <View style={styles.rowBetween}>
                  <Text style={styles.rowTitle}>{log.action}</Text>
                  <StatusBadge status={log.newStatus} />
                </View>
                <Text style={styles.rowMeta}>
                  {log.leadId?.leadId || 'Lead'} • {log.leadId?.customer?.fullName || 'Customer'} •{' '}
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent activities yet.</Text>
          )}
        </View>

        {/* Notifications Preview */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {data?.recentNotifications?.length ? (
            data.recentNotifications.map((n) => (
              <View key={n._id} style={styles.listRow}>
                <View style={styles.rowBetween}>
                  <Text style={styles.rowTitle}>{n.title}</Text>
                  {!n.isRead ? <View style={styles.unreadDot} /> : null}
                </View>
                <Text style={styles.rowMeta} numberOfLines={2}>
                  {n.message}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No notifications yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 16, paddingTop: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: COLORS.bg },
  errTitle: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16, marginBottom: 14 },
  statCard: {
    width: '23%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statValue: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  statLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2, textAlign: 'center' },
  mintSection: { backgroundColor: COLORS.mint, borderRadius: RADIUS.lg, padding: 14, marginBottom: 14 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 10 },
  quickItem: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  quickLabel: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 14,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  viewAll: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: { backgroundColor: COLORS.yellow, borderColor: COLORS.navy },
  filterText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.navy, fontWeight: '800' },
  leadCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leadCode: { fontSize: 11, fontWeight: '800', color: COLORS.blue },
  leadCustomer: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  leadMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  leadReferrer: { fontSize: 11, fontWeight: '600', color: COLORS.navy, marginTop: 6 },
  leadDate: { fontSize: 11, color: COLORS.textSecondary, marginTop: 6 },
  listRow: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: COLORS.bg },
  rowTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  rowMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.blue },
  emptyText: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 },
});
