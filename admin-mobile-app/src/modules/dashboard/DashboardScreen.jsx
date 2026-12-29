import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
  Bell,
  Briefcase,
  ChevronRight,
  ClipboardList,
  Crown,
  Menu,
  RefreshCw,
  TrendingUp,
  User,
  Users,
} from 'lucide-react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';
import { ErrorState, SkeletonList, StatusBadge } from '../../components/common/ExecutiveUI';
import { COLORS, RADIUS } from '../../theme/tokens';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['admin-mobile-dashboard'],
    queryFn: adminService.getDashboard,
  });

  if (isLoading) return <SkeletonList count={5} />;
  if (isError) return <ErrorState message="Unable to load Super Admin dashboard." onRetry={refetch} />;

  const totalLeads = data?.leads?.total ?? 0;
  const approved = data?.leads?.approved ?? 0;
  const pending = data?.leads?.pending ?? 0;
  const rejected = data?.leads?.rejected ?? 0;
  const duplicate = data?.leads?.duplicate ?? 0;

  const segments = [
    { label: 'Approved', value: approved, color: '#10B981' },
    { label: 'Pending', value: pending, color: '#F59E0B' },
    { label: 'Rejected', value: rejected, color: '#EF4444' },
    { label: 'Duplicate', value: duplicate, color: '#6366F1' },
  ];

  const kpis = [
    { label: 'Total Leads', value: totalLeads.toLocaleString('en-IN'), icon: ClipboardList, bg: '#EFF6FF', color: '#2563EB', route: 'Leads', params: { initialStatus: 'ALL' } },
    { label: 'Total Users', value: (data?.users?.total ?? 0).toLocaleString('en-IN'), icon: Users, bg: '#F3E8FF', color: '#7C3AED', route: 'Users', params: { initialStatus: 'ALL' } },
    { label: 'Active Projects', value: data?.projects?.active ?? 0, icon: Briefcase, bg: '#E0F2FE', color: '#0284C7', route: 'Projects', params: {} },
    { label: 'Pending Withdrawals', value: `₹${Number(data?.withdrawals?.pendingAmount ?? 0).toLocaleString('en-IN')}`, icon: Banknote, bg: '#FEF3C7', color: '#D97706', route: 'FinanceTab', params: { initialStatus: 'Pending' } },
  ];

  const size = 108;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const recentLeads = data?.recentLeads || [];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Deep Navy Hero Header */}
        <View style={styles.navyHero}>
          <View style={styles.heroTopBar}>
            <TouchableOpacity
              style={styles.heroMenuBtn}
              onPress={() => navigation.getParent()?.openDrawer?.()}
              accessibilityLabel="Open navigation drawer"
            >
              <Menu size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.heroLogoCenter}>
              <BrandLogo darkBackground width={140} height={24} />
            </View>
            <View style={styles.heroActions}>
              <TouchableOpacity style={styles.heroIconBtn} onPress={() => navigation.navigate('Notifications')}>
                <Bell size={18} color="#FFFFFF" />
                {Number(data?.unreadNotifications ?? 0) > 0 && <View style={styles.notifDot} />}
              </TouchableOpacity>
              <TouchableOpacity style={styles.heroAvatar} onPress={() => navigation.navigate('Settings')}>
                <Text style={styles.heroAvatarText}>{(user?.fullName || 'SA').slice(0, 2).toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.greetRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetTitle}>{getGreeting()}, {user?.fullName?.split(' ')[0] || 'Admin'}</Text>
              <Text style={styles.greetSub}>Here's your business overview</Text>
            </View>
            <View style={styles.crownWrap}>
              <Crown size={22} color="#FBBF24" />
            </View>
          </View>

          {/* Platform Earnings Card */}
          <TouchableOpacity activeOpacity={0.9} style={styles.earningsCard} onPress={() => navigation.navigate('WalletOverview')}>
            <View style={styles.earnWaveWrap} pointerEvents="none">
              <Svg width="100%" height={48} viewBox="0 0 320 48" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#3B82F6" stopOpacity="0.28" />
                    <Stop offset="1" stopColor="#3B82F6" stopOpacity="0" />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M0 40 Q45 36, 80 28 T160 22 T240 12 T320 18 L320 48 L0 48 Z"
                  fill="url(#earnGrad)"
                />
                <Path
                  d="M0 40 Q45 36, 80 28 T160 22 T240 12 T320 18"
                  fill="none"
                  stroke="#3B82F6"
                  strokeOpacity="0.45"
                  strokeWidth="2"
                />
              </Svg>
            </View>
            <View style={styles.earnTop}>
              <Text style={styles.earnLbl}>Total Earnings (Platform)</Text>
              <View style={styles.earnPill}>
                <TrendingUp size={11} color="#FFFFFF" />
                <Text style={styles.earnPillText}>LIVE</Text>
              </View>
            </View>
            <Text style={styles.earnVal}>₹{Number(data?.wallets?.totalEarned ?? 0).toLocaleString('en-IN')}</Text>
            <Text style={styles.earnSub}>
              Available Liquidity: ₹{Number(data?.wallets?.availableBalance ?? 0).toLocaleString('en-IN')} • Paid: ₹{Number(data?.withdrawals?.paidAmount ?? 0).toLocaleString('en-IN')}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* 4 KPI Tiles */}
          <View style={styles.kpiGrid}>
            {kpis.map(({ label, value, icon: Icon, bg, color, route, params }) => (
              <TouchableOpacity
                key={label}
                activeOpacity={0.85}
                style={styles.kpiCard}
                onPress={() => navigation.navigate(route, params)}
              >
                <View style={[styles.kpiIcon, { backgroundColor: bg }]}>
                  <Icon size={17} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.kpiLbl} numberOfLines={2}>{label}</Text>
                  <Text style={styles.kpiVal} numberOfLines={1}>{value}</Text>
                </View>
                <ChevronRight size={14} color="#94A3B8" />
              </TouchableOpacity>
            ))}
          </View>

          {/* Lead Status Overview Donut */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={[styles.cardTitle, { marginBottom: 0 }]}>Lead Status Overview</Text>
              <TouchableOpacity onPress={refetch} style={styles.refreshIconBtn} accessibilityLabel="Refresh overview">
                <RefreshCw size={15} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={[styles.donutRow, { marginTop: 12 }]}>
              <View style={styles.donutWrap}>
                <Svg width={size} height={size}>
                  <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#E2E8F0" strokeWidth={strokeWidth} fill="none" />
                  {totalLeads > 0 &&
                    segments.map((seg, idx) => {
                      const dash = (seg.value / totalLeads) * circumference;
                      const currentOffset = offset;
                      offset += dash;
                      return (
                        <Circle
                          key={idx}
                          cx={size / 2}
                          cy={size / 2}
                          r={radius}
                          stroke={seg.color}
                          strokeWidth={strokeWidth}
                          strokeDasharray={`${dash} ${circumference}`}
                          strokeDashoffset={-currentOffset}
                          rotation="-90"
                          origin={`${size / 2}, ${size / 2}`}
                          fill="none"
                        />
                      );
                    })}
                </Svg>
                <View style={styles.donutCenter}>
                  <Text style={styles.donutTotal}>{totalLeads}</Text>
                  <Text style={styles.donutSub}>Total Leads</Text>
                </View>
              </View>

              <View style={styles.legendCol}>
                {segments.map((s) => {
                  const pct = totalLeads > 0 ? ((s.value / totalLeads) * 100).toFixed(1) : '0.0';
                  return (
                    <View key={s.label} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                      <Text style={styles.legendLbl}>{s.label}</Text>
                      <Text style={styles.legendVal}>{s.value} ({pct}%)</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Recent Leads */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Recent Leads</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Leads')}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>
            {recentLeads.length === 0 ? (
              <Text style={styles.empty}>No recent leads recorded.</Text>
            ) : (
              recentLeads.slice(0, 5).map((lead) => (
                <TouchableOpacity
                  key={lead._id}
                  style={styles.leadRow}
                  onPress={() => navigation.navigate('Leads', { initialSearch: lead.leadId })}
                >
                  <View style={styles.leadAvatar}>
                    <User size={16} color="#2563EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.leadId}>{lead.leadId}</Text>
                    <Text style={styles.leadName}>{lead.customer?.fullName || 'Customer'}</Text>
                    <Text style={styles.leadProj} numberOfLines={1}>{lead.projectId?.name || 'Project'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <StatusBadge status={lead.status} />
                    <Text style={styles.leadTime}>
                      {lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('en-IN') : ''}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#071A36' },
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  navyHero: {
    backgroundColor: '#071A36',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  heroTopBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroMenuBtn: {
    width: 36,
    height: 36,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  heroLogoCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#EF4444',
  },
  heroAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#2563EB',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  greetRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 14 },
  greetTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  greetSub: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  crownWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  earningsCard: {
    backgroundColor: '#0D2B52',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.28)',
    overflow: 'hidden',
  },
  earnWaveWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 48,
  },
  earnTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  earnLbl: { fontSize: 12, color: '#CBD5E1', fontWeight: '600' },
  earnPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#16A34A',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  earnPillText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
  earnVal: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginTop: 6 },
  earnSub: { fontSize: 11, color: '#94A3B8', marginTop: 6 },
  body: { padding: 16 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  kpiCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  refreshIconBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiLbl: { fontSize: 10.5, lineHeight: 13, color: COLORS.textSecondary, fontWeight: '600' },
  kpiVal: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  donutWrap: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  donutCenter: { position: 'absolute', alignItems: 'center' },
  donutTotal: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  donutSub: { fontSize: 9, color: COLORS.textSecondary, fontWeight: '600' },
  legendCol: { flex: 1, gap: 7 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendLbl: { flex: 1, fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  legendVal: { fontSize: 11, color: COLORS.textPrimary, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  viewAll: { fontSize: 12, fontWeight: '700', color: COLORS.accent },
  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  leadAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadAvatarText: { fontSize: 13, fontWeight: '800', color: '#2563EB' },
  leadId: { fontSize: 11, fontWeight: '800', color: COLORS.textPrimary },
  leadName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  leadProj: { fontSize: 11, color: COLORS.textSecondary },
  leadTime: { fontSize: 10, color: COLORS.textSecondary },
  empty: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 },
});
