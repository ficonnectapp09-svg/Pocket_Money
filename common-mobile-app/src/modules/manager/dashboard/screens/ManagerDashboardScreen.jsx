import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
import BrandLogo from '../../../../components/common/BrandLogo';
import {
  MgrErrorState,
  MgrPrimaryButton,
  MgrSkeletonList,
  MgrStatusBadge,
} from '../../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../../theme/managerTokens';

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

  if (isLoading) return <MgrSkeletonList count={5} />;
  if (isError) return <MgrErrorState message="Unable to load manager operations." onRetry={refetch} />;

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const stats = [
    { label: 'Total Leads', value: data?.totalLeads ?? 0, route: 'LeadQueue' },
    { label: 'Pending Queue', value: data?.newAndPending ?? 0, route: 'LeadQueue' },
    { label: 'Verifying', value: data?.underVerification ?? 0, route: 'LeadQueue' },
    { label: 'Approved', value: data?.approved ?? 0, route: 'LeadQueue' },
    { label: 'Rejected', value: data?.rejected ?? 0, route: 'LeadQueue' },
    { label: 'Duplicate', value: data?.duplicate ?? 0, route: 'LeadQueue' },
    { label: 'Users', value: data?.totalUsers ?? 0, route: 'LeadQueue' },
    { label: 'Active Projects', value: data?.activeProjects ?? 0, route: 'LeadQueue' },
  ];

  const quickActions = [
    { label: 'Lead Queue', icon: ClipboardList, route: 'LeadQueue' },
    { label: 'Bank Verify', icon: ShieldCheck, route: 'BankVerification' },
    { label: 'Activities', icon: Activity, route: 'ManagerActivity' },
    { label: 'Profile', icon: User, route: 'ManagerProfile' },
  ];

  const unread = data?.unreadNotificationsCount ?? 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* 1. Operations Pro Workspace Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <BrandLogo darkBackground={false} width={128} height={22} />
            <View style={styles.opsBadge}>
              <Text style={styles.opsBadgeText}>OPERATIONS PRO • {today}</Text>
            </View>
          </View>
          <View style={styles.headerBottom}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting} numberOfLines={1}>
                Hello, {user?.fullName || 'Manager'}
              </Text>
              <Text style={styles.subGreeting}>Today's verification & CRM queue</Text>
            </View>
            <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notifications')}>
              <Bell size={18} color={MGR_COLORS.primary} />
              {unread > 0 ? (
                <View style={styles.bellDot}>
                  <Text style={styles.bellDotText}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Pending Lead Review Queue Banner */}
        <View style={styles.queueBanner}>
          <View style={styles.queueTop}>
            <Text style={styles.queueTag}>PENDING REVIEW QUEUE</Text>
            <Clock size={16} color="#FDBA74" />
          </View>
          <Text style={styles.queueCount}>{data?.newAndPending ?? 0} Leads</Text>
          <Text style={styles.queueSub}>
            Under Verification: {data?.underVerification ?? 0} • Info Requested: {data?.infoRequested ?? 0}
          </Text>
          <View style={styles.queueBtns}>
            <TouchableOpacity style={styles.queuePrimaryBtn} onPress={() => navigation.navigate('LeadQueue')}>
              <Text style={styles.queuePrimaryText}>Open Lead Queue</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.queueSecBtn} onPress={() => navigation.navigate('BankVerification')}>
              <Text style={styles.queueSecText}>Bank Verify</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Operational Overview Grid */}
        <Text style={styles.secTitle}>Operational Overview</Text>
        <View style={styles.grid}>
          {stats.map((s) => (
            <TouchableOpacity
              key={s.label}
              style={styles.statCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(s.route)}
            >
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLbl} numberOfLines={1}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 4. Quick Action Shortcuts */}
        <Text style={styles.secTitle}>Quick Actions</Text>
        <View style={styles.quickRow}>
          {quickActions.map(({ label, icon: Icon, route }) => (
            <TouchableOpacity
              key={label}
              style={styles.quickItem}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(route)}
            >
              <View style={styles.quickIcon}>
                <Icon size={17} color={MGR_COLORS.accent} />
              </View>
              <Text style={styles.quickLabel} numberOfLines={1}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 5. Recently Added Leads */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.secTitle}>Recently Added Leads</Text>
            <TouchableOpacity onPress={() => navigation.navigate('LeadQueue')}>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 12 }}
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
            recentLeads.slice(0, 5).map((lead) => (
              <TouchableOpacity
                key={lead._id}
                style={styles.leadCard}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('LeadDetailVerify', { id: lead._id })}
              >
                <View style={styles.leadTop}>
                  <Text style={styles.leadId}>{lead.leadId}</Text>
                  <MgrStatusBadge status={lead.status} />
                </View>
                <Text style={styles.leadName}>{lead.customer?.fullName || 'Customer'}</Text>
                <Text style={styles.leadMeta} numberOfLines={1}>
                  {lead.projectId?.name || 'Project'} • By {lead.userId?.fullName || 'Partner'} (
                  {lead.userId?.userId || '—'})
                </Text>
                <View style={styles.leadBottom}>
                  <Text style={styles.leadDate}>
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : ''}
                  </Text>
                  <Text style={styles.leadReward}>₹{lead.rewardSnapshot?.amount ?? 0}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent leads in this filter.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: MGR_COLORS.bg },
  container: { flex: 1, backgroundColor: MGR_COLORS.bg, padding: 16 },
  headerCard: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    marginBottom: 14,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: MGR_COLORS.bg,
  },
  opsBadge: {
    backgroundColor: MGR_COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  opsBadgeText: { fontSize: 10, fontWeight: '800', color: MGR_COLORS.primary },
  headerBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 10 },
  greeting: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.textPrimary },
  subGreeting: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 2 },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: MGR_COLORS.bg,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: MGR_COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellDotText: { fontSize: 9, fontWeight: '800', color: MGR_COLORS.white },
  queueBanner: {
    backgroundColor: MGR_COLORS.primary,
    borderRadius: MGR_RADIUS.xl,
    padding: 18,
    marginBottom: 16,
  },
  queueTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  queueTag: { fontSize: 11, fontWeight: '800', color: '#FDBA74', letterSpacing: 0.7 },
  queueCount: { fontSize: 28, fontWeight: '800', color: MGR_COLORS.white, marginTop: 6 },
  queueSub: { fontSize: 12, color: '#FED7AA', marginTop: 4 },
  queueBtns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  queuePrimaryBtn: {
    flex: 1,
    backgroundColor: MGR_COLORS.accent,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  queuePrimaryText: { color: MGR_COLORS.white, fontSize: 13, fontWeight: '700' },
  queueSecBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  queueSecText: { color: MGR_COLORS.white, fontSize: 13, fontWeight: '700' },
  secTitle: { fontSize: 14, fontWeight: '800', color: MGR_COLORS.textPrimary, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  statCard: {
    width: '23.3%',
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  statVal: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
  statLbl: { fontSize: 10, fontWeight: '700', color: MGR_COLORS.textSecondary, marginTop: 3 },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  quickItem: {
    flex: 1,
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  quickIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: MGR_COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: { fontSize: 11, fontWeight: '700', color: MGR_COLORS.textPrimary },
  sectionCard: {
    backgroundColor: MGR_COLORS.surface,
    borderRadius: MGR_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  viewAll: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.accent, marginBottom: 10 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: MGR_COLORS.bg,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  filterPillActive: { backgroundColor: MGR_COLORS.accent, borderColor: MGR_COLORS.accent },
  filterText: { fontSize: 11, fontWeight: '700', color: MGR_COLORS.textPrimary },
  filterTextActive: { color: MGR_COLORS.white },
  leadCard: {
    backgroundColor: MGR_COLORS.surfaceMuted,
    borderRadius: MGR_RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    marginBottom: 8,
  },
  leadTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  leadId: { fontSize: 11, fontWeight: '800', color: MGR_COLORS.accent },
  leadName: { fontSize: 14, fontWeight: '800', color: MGR_COLORS.textPrimary, marginTop: 4 },
  leadMeta: { fontSize: 11, color: MGR_COLORS.textSecondary, marginTop: 2 },
  leadBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  leadDate: { fontSize: 10, color: MGR_COLORS.textSecondary },
  leadReward: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.primary },
  emptyText: { fontSize: 12, color: MGR_COLORS.textSecondary, textAlign: 'center', paddingVertical: 14 },
});
