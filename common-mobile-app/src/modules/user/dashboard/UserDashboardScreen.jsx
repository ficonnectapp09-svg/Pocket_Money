import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  EyeOff,
  FileText,
  Send,
  Users,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import { EarnErrorState, EarnSkeletonList, EarnStatusBadge } from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function UserDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-dashboard'],
    queryFn: userMobileService.getDashboard,
  });

  if (isLoading) return <EarnSkeletonList count={5} />;
  if (isError) return <EarnErrorState message="Unable to load your Pocket Earn home." onRetry={refetch} />;

  const wallet = data?.wallet || {};
  const leads = data?.leads || {};

  const kpis = [
    { label: 'Total Referrals', value: leads.total ?? 0, icon: Users, bg: '#CCFBF1', color: '#0D9488' },
    { label: 'Approved', value: leads.approved ?? 0, icon: CheckCircle2, bg: '#D1FAE5', color: '#059669' },
    { label: 'Pending', value: leads.pending ?? 0, icon: Clock, bg: '#FEF3C7', color: '#D97706' },
    { label: 'Earnings', value: `₹${Number(wallet.totalEarned ?? 0).toLocaleString('en-IN')}`, icon: Coins, bg: '#FEF9C3', color: '#CA8A04' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Deep Emerald Hero Header */}
        <View style={styles.emeraldHero}>
          <View style={styles.topBar}>
            <BrandLogo darkBackground width={132} height={22} />
            <View style={styles.topActions}>
              <TouchableOpacity style={styles.topIconBtn} onPress={() => navigation.navigate('Notifications')}>
                <Bell size={17} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.topAvatar} onPress={() => navigation.navigate('UserProfile')}>
                <Text style={styles.topAvatarText}>{(user?.fullName || 'P').slice(0, 2).toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.greet}>Hi {user?.fullName?.split(' ')[0] || 'Partner'}!</Text>
          <Text style={styles.subGreet}>Refer projects and earn rewards</Text>

          {/* Wallet Balance Card */}
          <View style={styles.walletCard}>
            <View style={styles.walletTop}>
              <View>
                <Text style={styles.walletLbl}>Wallet Balance</Text>
                <Text style={styles.walletVal}>
                  {hideBalance ? '₹ •••••' : `₹${Number(wallet.availableBalance ?? 0).toLocaleString('en-IN')}`}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setHideBalance((v) => !v)} style={styles.eyeBtn}>
                {hideBalance ? <EyeOff size={18} color="#A7F3D0" /> : <Eye size={18} color="#A7F3D0" />}
              </TouchableOpacity>
            </View>

            <View style={styles.walletBtns}>
              <TouchableOpacity style={styles.withdrawBtn} onPress={() => navigation.navigate('UserWallet')}>
                <Send size={14} color="#064E3B" />
                <Text style={styles.withdrawText}>Withdraw</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.historyBtn} onPress={() => navigation.navigate('UserWallet')}>
                <FileText size={14} color="#FFFFFF" />
                <Text style={styles.historyText}>Transaction History</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {/* 4 KPI Cards */}
          <View style={styles.kpiGrid}>
            {kpis.map(({ label, value, icon: Icon, bg, color }) => (
              <TouchableOpacity key={label} style={styles.kpiCard} onPress={() => navigation.navigate('MyLeads')}>
                <View style={[styles.kpiIcon, { backgroundColor: bg }]}>
                  <Icon size={17} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.kpiLbl}>{label}</Text>
                  <Text style={styles.kpiVal}>{value}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Available Projects */}
          <View style={styles.secHeader}>
            <Text style={styles.secTitle}>Available Projects</Text>
            <TouchableOpacity onPress={() => navigation.navigate('UserProjects')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, marginBottom: 16 }}>
            {(data?.activeProjects || []).map((proj) => (
              <TouchableOpacity
                key={proj._id}
                activeOpacity={0.85}
                style={styles.projCard}
                onPress={() => navigation.navigate('ProjectDetail', { id: proj._id, name: proj.name })}
              >
                <View style={styles.projIconBox}>
                  <Briefcase size={22} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.projName} numberOfLines={1}>{proj.name}</Text>
                  <Text style={styles.projDesc} numberOfLines={2}>
                    {proj.description || 'Refer eligible customers and earn per successful lead.'}
                  </Text>
                  <View style={styles.projFoot}>
                    <View style={styles.rewardPill}>
                      <Text style={styles.rewardText}>Reward: ₹{proj.effectiveReward?.amount ?? 0} / Lead</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.goBtn}
                      onPress={() => navigation.navigate('SubmitLead', { projectId: proj._id, projectName: proj.name })}
                    >
                      <ArrowRight size={15} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Recent Referrals */}
          <View style={styles.card}>
            <View style={styles.secHeader}>
              <Text style={styles.secTitle}>Recent Referrals</Text>
              <TouchableOpacity onPress={() => navigation.navigate('MyLeads')}>
                <Text style={styles.viewAll}>View All</Text>
              </TouchableOpacity>
            </View>
            {(data?.recentLeads || []).length === 0 ? (
              <Text style={styles.empty}>No referrals submitted yet.</Text>
            ) : (
              data.recentLeads.slice(0, 5).map((l) => (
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#064E3B' },
  container: { flex: 1, backgroundColor: '#F0FDF4' },
  emeraldHero: {
    backgroundColor: '#064E3B',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
  },
  topAvatarText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  greet: { fontSize: 21, fontWeight: '800', color: '#FFFFFF', marginTop: 14 },
  subGreet: { fontSize: 12, color: '#A7F3D0', marginTop: 2, marginBottom: 14 },
  walletCard: {
    backgroundColor: '#065F46',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(167,243,208,0.25)',
  },
  walletTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  walletLbl: { fontSize: 12, color: '#A7F3D0', fontWeight: '600' },
  walletVal: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginTop: 4 },
  eyeBtn: { padding: 6 },
  walletBtns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  withdrawBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 10,
  },
  withdrawText: { fontSize: 13, fontWeight: '800', color: '#064E3B' },
  historyBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 999,
    paddingVertical: 10,
  },
  historyText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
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
  viewAll: { fontSize: 12, fontWeight: '700', color: USER_COLORS.accent },
  projCard: {
    width: 280,
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  projIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projName: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary },
  projDesc: { fontSize: 11, color: USER_COLORS.textSecondary, marginTop: 3 },
  projFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  rewardPill: { backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  rewardText: { fontSize: 10, fontWeight: '800', color: '#064E3B' },
  goBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#059669',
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
    borderTopColor: '#F0FDF4',
  },
  refAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  refAvatarText: { fontSize: 13, fontWeight: '800', color: '#064E3B' },
  refId: { fontSize: 11, fontWeight: '800', color: USER_COLORS.accent },
  refName: { fontSize: 13, fontWeight: '700', color: USER_COLORS.textPrimary },
  refProj: { fontSize: 11, color: USER_COLORS.textSecondary },
  empty: { fontSize: 12, color: USER_COLORS.textSecondary, textAlign: 'center', paddingVertical: 12 },
});
