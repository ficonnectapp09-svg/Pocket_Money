import React, { useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Bell,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  CopyX,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react-native';
import { managerMobileService } from '../../leads/services/mobileApi';
import { useAuth } from '../../../../context/AuthContext';
import BrandLogo from '../../../../components/common/BrandLogo';
import { MgrErrorState, MgrSkeletonList, MgrStatusBadge } from '../../../../components/manager/OperationsUI';
import { MGR_COLORS, MGR_RADIUS } from '../../../../theme/managerTokens';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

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
    return list.filter((l) => l.status === recentFilter);
  }, [data?.recentLeads, recentFilter]);

  if (isLoading) return <MgrSkeletonList count={5} />;
  if (isError) return <MgrErrorState message="Unable to load manager operations." onRetry={refetch} />;

  const kpis = [
    { label: 'Total Leads', value: data?.totalLeads ?? 0, icon: ClipboardList, bg: '#DBEAFE', color: '#2563EB' },
    { label: 'New Leads', value: data?.newAndPending ?? 0, icon: Sparkles, bg: '#F3E8FF', color: '#7C3AED' },
    { label: 'Approved', value: data?.approved ?? 0, icon: CheckCircle2, bg: '#DCFCE7', color: '#16A34A' },
    { label: 'Duplicate', value: data?.duplicate ?? 0, icon: CopyX, bg: '#FEE2E2', color: '#DC2626' },
  ];

  const quickActions = [
    { label: 'All Leads', icon: ClipboardList, route: 'LeadQueue' },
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
        {/* Top Bar */}
        <View style={styles.topBar}>
          <BrandLogo darkBackground={false} width={132} height={22} />
          <View style={styles.topRight}>
            <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notifications')}>
              <Bell size={18} color={MGR_COLORS.textPrimary} />
              {unread > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{unread > 9 ? '9+' : unread}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
            <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('ManagerProfile')}>
              <Text style={styles.avatarText}>{(user?.fullName || 'MG').slice(0, 2).toUpperCase()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Greeting */}
        <Text style={styles.greet}>{getGreeting()}, {user?.fullName?.split(' ')[0] || 'Manager'}</Text>
        <Text style={styles.subGreet}>Review, approve and manage leads</Text>

        {/* Warm Orange Pending Banner */}
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.pendingBanner}
          onPress={() => navigation.navigate('LeadQueue')}
        >
          <View style={styles.bannerIcon}>
            <ClipboardList size={20} color="#EA580C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerLbl}>Pending for Review</Text>
            <Text style={styles.bannerVal}>{data?.newAndPending ?? 0} Leads</Text>
          </View>
          <ChevronRight size={20} color="#FFFFFF" />
        </TouchableOpacity>

        {/* 4 KPI Cards */}
        <View style={styles.kpiGrid}>
          {kpis.map(({ label, value, icon: Icon, bg, color }) => (
            <TouchableOpacity
              key={label}
              activeOpacity={0.85}
              style={styles.kpiCard}
              onPress={() => navigation.navigate('LeadQueue')}
            >
              <View style={[styles.kpiIcon, { backgroundColor: bg }]}>
                <Icon size={17} color={color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.kpiLbl}>{label}</Text>
                <Text style={styles.kpiVal}>{value}</Text>
              </View>
              <ChevronRight size={14} color={MGR_COLORS.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Recently Added Leads */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Recently Added Leads</Text>
            <TouchableOpacity onPress={() => navigation.navigate('LeadQueue')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {recentLeads.length === 0 ? (
            <Text style={styles.empty}>No leads submitted yet.</Text>
          ) : (
            recentLeads.slice(0, 5).map((lead) => (
              <TouchableOpacity
                key={lead._id}
                style={styles.leadRow}
                onPress={() => navigation.navigate('LeadDetailVerify', { id: lead._id })}
              >
                <View style={styles.leadAvatar}>
                  <Text style={styles.leadAvatarText}>
                    {(lead.customer?.fullName || 'L').slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.leadId}>{lead.leadId}</Text>
                  <Text style={styles.leadName}>{lead.customer?.fullName || 'Customer'}</Text>
                  <Text style={styles.leadProj} numberOfLines={1}>{lead.projectId?.name || 'Project'}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <MgrStatusBadge status={lead.status} />
                  <Text style={styles.leadDate}>
                    {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : ''}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Quick Actions */}
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.quickRow}>
          {quickActions.map(({ label, icon: Icon, route }) => (
            <TouchableOpacity key={label} style={styles.quickCard} onPress={() => navigation.navigate(route)}>
              <View style={styles.quickIcon}>
                <Icon size={18} color={MGR_COLORS.accent} />
              </View>
              <Text style={styles.quickLbl} numberOfLines={1}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF7ED' },
  container: { flex: 1, backgroundColor: '#FFF7ED', padding: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#9A3412',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  greet: { fontSize: 22, fontWeight: '800', color: MGR_COLORS.textPrimary },
  subGreet: { fontSize: 12, color: MGR_COLORS.textSecondary, marginTop: 2, marginBottom: 14 },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#EA580C',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  bannerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerLbl: { fontSize: 12, color: '#FFEDD5', fontWeight: '600' },
  bannerVal: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  kpiCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: MGR_RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  kpiIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kpiLbl: { fontSize: 11, color: MGR_COLORS.textSecondary, fontWeight: '600' },
  kpiVal: { fontSize: 16, fontWeight: '800', color: MGR_COLORS.textPrimary, marginTop: 1 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: MGR_RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
    marginBottom: 14,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: MGR_COLORS.textPrimary, marginBottom: 8 },
  viewAll: { fontSize: 12, fontWeight: '800', color: MGR_COLORS.accent, marginBottom: 8 },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#FFF7ED',
  },
  leadAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadAvatarText: { fontSize: 13, fontWeight: '800', color: '#9A3412' },
  leadId: { fontSize: 11, fontWeight: '800', color: MGR_COLORS.accent },
  leadName: { fontSize: 13, fontWeight: '700', color: MGR_COLORS.textPrimary },
  leadProj: { fontSize: 11, color: MGR_COLORS.textSecondary },
  leadDate: { fontSize: 10, color: MGR_COLORS.textSecondary },
  quickRow: { flexDirection: 'row', gap: 8 },
  quickCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: MGR_RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MGR_COLORS.borderMuted,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLbl: { fontSize: 11, fontWeight: '700', color: MGR_COLORS.textPrimary },
  empty: { fontSize: 12, color: MGR_COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 },
});
