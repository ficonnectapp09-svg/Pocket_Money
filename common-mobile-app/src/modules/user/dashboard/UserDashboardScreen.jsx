import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  EyeOff,
  FileText,
  LogIn,
  Megaphone,
  Menu,
  Send,
  Users,
  Wallet,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import BannerCarousel from '../../../components/user/BannerCarousel';
import { EarnErrorState, EarnSkeletonList, EarnStatusBadge } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function UserDashboardScreen({ navigation }) {
  const { user, isAuthenticated, setPendingIntent } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);

  const {
    data: dashData,
    isLoading: dashLoading,
    isError: dashError,
    refetch: refetchDash,
    isRefetching: dashRefetching,
  } = useQuery({
    queryKey: ['common-user-dashboard'],
    queryFn: userMobileService.getDashboard,
    enabled: isAuthenticated,
  });

  const {
    data: publicProjectsRes,
    isLoading: projLoading,
    isError: projError,
    refetch: refetchProj,
    isRefetching: projRefetching,
  } = useQuery({
    queryKey: ['common-user-projects'],
    queryFn: () => userMobileService.getProjects({ limit: 8 }),
  });

  const isLoading = isAuthenticated ? dashLoading : projLoading;
  const isError = isAuthenticated ? dashError : projError;

  if (isLoading) return <EarnSkeletonList count={5} />;
  if (isError) {
    return (
      <EarnErrorState
        message="Unable to load home dashboard."
        onRetry={isAuthenticated ? refetchDash : refetchProj}
      />
    );
  }

  const wallet = dashData?.wallet || {};
  const leads = dashData?.leads || {};
  const projects = isAuthenticated
    ? dashData?.projects || []
    : Array.isArray(publicProjectsRes)
    ? publicProjectsRes
    : publicProjectsRes?.items || [];

  const kpis = [
    { label: 'Total Referrals', value: leads.total ?? 0, icon: Users, bg: '#EFF6FF', color: '#0756B5' },
    { label: 'Approved', value: leads.approved ?? 0, icon: CheckCircle2, bg: '#ECFDF5', color: '#16A34A' },
    { label: 'Pending', value: leads.pending ?? 0, icon: Clock, bg: '#FFFBEB', color: '#D97706' },
    {
      label: 'Total Earnings',
      value: `₹${Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}`,
      icon: Coins,
      bg: '#F5F3FF',
      color: '#7C3AED',
    },
  ];

  const handleRefresh = () => {
    refetchProj();
    if (isAuthenticated) refetchDash();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 112 }}
        refreshControl={
          <RefreshControl
            refreshing={isAuthenticated ? dashRefetching : projRefetching}
            onRefresh={handleRefresh}
          />
        }
      >
        {/* Crisp White Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.topIconBtn} onPress={() => navigation.navigate('UserProjects')}>
            <Menu size={18} color={USER_COLORS.primary} />
          </TouchableOpacity>
          <BrandLogo darkBackground={false} width={132} height={26} />
          {isAuthenticated ? (
            <View style={styles.topActions}>
              <TouchableOpacity style={styles.topIconBtn} onPress={() => navigation.navigate('Notifications')}>
                <Bell size={18} color={USER_COLORS.primary} />
                {Number(dashData?.unreadNotifications ?? 0) > 0 && (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>
                      {dashData.unreadNotifications > 9 ? '9+' : dashData.unreadNotifications}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.topAvatar} onPress={() => navigation.navigate('UserProfile')}>
                <Text style={styles.topAvatarText}>{(user?.fullName || 'P').slice(0, 2).toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.signInChip} onPress={() => navigation.navigate('Auth')}>
              <LogIn size={13} color={USER_COLORS.primary} />
              <Text style={styles.signInChipText}>Sign In</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 1. Dynamic Advertisement Banner Carousel */}
        <BannerCarousel navigation={navigation} />

        {/* 2. Authenticated Wallet Hero OR Guest Sign-In Hero */}
        {isAuthenticated ? (
          <View style={styles.navyHero}>
            <View style={styles.heroHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.greet}>Hi {user?.fullName?.split(' ')[0] || 'Partner'}!</Text>
                <Text style={styles.subGreet}>Refer projects and earn real rewards.</Text>
              </View>
              <View style={styles.heroBadge}>
                <Megaphone size={24} color={USER_COLORS.accent} />
              </View>
            </View>

            <View style={styles.walletCard}>
              <View style={styles.walletTop}>
                <View style={styles.walletLeft}>
                  <View style={styles.walletIconBox}>
                    <Wallet size={20} color={USER_COLORS.primary} />
                  </View>
                  <View>
                    <Text style={styles.walletLbl}>Wallet Balance</Text>
                    <Text style={styles.walletVal}>
                      {hideBalance ? '₹ •••••' : `₹${Number(wallet.availableBalance ?? 0).toLocaleString('en-IN')}`}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => setHideBalance((v) => !v)} style={styles.eyeBtn}>
                  {hideBalance ? <EyeOff size={18} color="#64748B" /> : <Eye size={18} color="#64748B" />}
                </TouchableOpacity>
              </View>

              <View style={styles.walletBtns}>
                <TouchableOpacity style={styles.withdrawBtn} onPress={() => navigation.navigate('UserWallet')}>
                  <Send size={14} color={USER_COLORS.primary} />
                  <Text style={styles.withdrawText}>Withdraw</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.historyBtn} onPress={() => navigation.navigate('UserWallet')}>
                  <FileText size={14} color={USER_COLORS.primary} />
                  <Text style={styles.historyText}>Transactions</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.navyHero}>
            <View style={styles.heroHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.greet}>Refer &amp; Earn Real Rewards</Text>
                <Text style={styles.subGreet}>
                  Explore active projects and sign in when ready to submit a referral.
                </Text>
              </View>
              <View style={styles.heroBadge}>
                <Award size={24} color={USER_COLORS.accent} />
              </View>
            </View>
            <View style={styles.guestCtaCard}>
              <Text style={styles.guestCtaTitle}>Sign In to View Earnings &amp; Wallet</Text>
              <Text style={styles.guestCtaSub}>
                Track referrals, verify bank details, and withdraw rewards securely.
              </Text>
              <TouchableOpacity style={styles.guestBtn} onPress={() => navigation.navigate('Auth')}>
                <LogIn size={15} color={USER_COLORS.primary} />
                <Text style={styles.guestBtnText}>Sign In / Register</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.body}>
          {/* 3. KPI Grid (Authenticated Only) */}
          {isAuthenticated && (
            <View style={styles.kpiGrid}>
              {kpis.map(({ label, value, icon: Icon, bg, color }) => (
                <View key={label} style={styles.kpiCard}>
                  <View style={[styles.kpiIcon, { backgroundColor: bg }]}>
                    <Icon size={17} color={color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.kpiLbl} numberOfLines={1}>{label}</Text>
                    <Text style={styles.kpiVal} numberOfLines={1}>{value}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 4. Available Projects */}
          <View style={styles.secHeader}>
            <Text style={styles.secTitle}>Available Projects</Text>
            <TouchableOpacity onPress={() => navigation.navigate('UserProjects')}>
              <Text style={styles.viewAll}>View All →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 16 }}>
            {projects.slice(0, 6).map((p) => (
              <TouchableOpacity
                key={p._id}
                activeOpacity={0.85}
                style={styles.projCard}
                onPress={() => navigation.navigate('ProjectDetail', { id: p._id, name: p.name })}
              >
                <View style={styles.projIconBox}>
                  <Briefcase size={22} color={USER_COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.projName} numberOfLines={1}>{p.name}</Text>
                  <Text style={styles.projDesc} numberOfLines={2}>
                    {p.description || 'Refer eligible customers and earn rewards.'}
                  </Text>
                  <View style={styles.projFoot}>
                    <View style={styles.rewardPill}>
                      <Text style={styles.rewardText}>
                        {p.effectiveReward ? `Reward: ₹${p.effectiveReward.amount}` : p.projectCode}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.goBtn}
                      onPress={() => {
                        if (!isAuthenticated) {
                          setPendingIntent({ action: 'REFER', projectId: p._id, projectName: p.name });
                          navigation.navigate('Auth');
                          return;
                        }
                        navigation.navigate('SubmitLead', { projectId: p._id, projectName: p.name });
                      }}
                    >
                      <ArrowRight size={14} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* 5. Recent Referrals (Authenticated Only) */}
          {isAuthenticated && (
            <>
              <View style={styles.secHeader}>
                <Text style={styles.secTitle}>Recent Referrals</Text>
                <TouchableOpacity onPress={() => navigation.navigate('MyLeads')}>
                  <Text style={styles.viewAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.card}>
                {(dashData?.recentLeads || []).length === 0 ? (
                  <Text style={styles.empty}>No referrals submitted yet.</Text>
                ) : (
                  dashData.recentLeads.slice(0, 4).map((l) => (
                    <TouchableOpacity
                      key={l._id}
                      style={styles.refRow}
                      onPress={() => navigation.navigate('LeadDetail', { leadId: l._id })}
                    >
                      <View style={styles.refAvatar}>
                        <Text style={styles.refAvatarText}>
                          {(l.customer?.fullName || 'R').slice(0, 1).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.refId}>{l.leadId}</Text>
                        <Text style={styles.refName}>{l.customer?.fullName}</Text>
                        <Text style={styles.refProj}>{l.projectId?.name}</Text>
                      </View>
                      <EarnStatusBadge status={l.status} />
                    </TouchableOpacity>
                  ))
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flex: 1, backgroundColor: USER_COLORS.bg },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: USER_COLORS.borderMuted,
  },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: USER_COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  signInChipText: { fontSize: 12, fontWeight: '800', color: USER_COLORS.primary },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notifBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  topAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: USER_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topAvatarText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  navyHero: {
    marginTop: 14,
    marginHorizontal: 16,
    backgroundColor: USER_COLORS.primary,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 18,
    borderRadius: 22,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 14,
  },
  heroBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greet: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  subGreet: { fontSize: 12, color: '#CBD5E1', marginTop: 3 },
  walletCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14 },
  walletTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  walletLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  walletIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletLbl: { fontSize: 11, color: USER_COLORS.textSecondary, fontWeight: '600' },
  walletVal: { fontSize: 22, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 2 },
  eyeBtn: { padding: 6 },
  walletBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  withdrawBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: USER_COLORS.accent,
    borderRadius: 999,
    paddingVertical: 9,
  },
  withdrawText: { fontSize: 12.5, fontWeight: '800', color: USER_COLORS.primary },
  historyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    borderRadius: 999,
    paddingVertical: 9,
  },
  historyText: { fontSize: 12.5, fontWeight: '700', color: USER_COLORS.primary },
  guestCtaCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  guestCtaTitle: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  guestCtaSub: { fontSize: 11.5, color: '#CBD5E1', marginTop: 3 },
  guestBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: USER_COLORS.accent,
    borderRadius: 999,
    paddingVertical: 10,
  },
  guestBtnText: { fontSize: 12.5, fontWeight: '800', color: USER_COLORS.primary },
  body: { padding: 16 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  kpiCard: {
    width: '48.4%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  kpiIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kpiLbl: { fontSize: 11, color: USER_COLORS.textSecondary, fontWeight: '600' },
  kpiVal: { fontSize: 16, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 2 },
  secHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  secTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.textPrimary },
  viewAll: { fontSize: 12, fontWeight: '700', color: USER_COLORS.blue },
  projCard: {
    width: 265,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  projIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projName: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary },
  projDesc: { fontSize: 11, color: USER_COLORS.textSecondary, marginTop: 3 },
  projFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  rewardPill: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  rewardText: { fontSize: 10, fontWeight: '800', color: USER_COLORS.success },
  goBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: USER_COLORS.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  refRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  refAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refAvatarText: { fontSize: 13, fontWeight: '800', color: USER_COLORS.blue },
  refId: { fontSize: 11, fontWeight: '800', color: USER_COLORS.primary },
  refName: { fontSize: 13, fontWeight: '700', color: USER_COLORS.textPrimary },
  refProj: { fontSize: 11, color: USER_COLORS.textSecondary },
  empty: { fontSize: 12, color: USER_COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 },
});
