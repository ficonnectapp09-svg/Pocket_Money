import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
  Bell,
  Briefcase,
  ClipboardList,
  Landmark,
  LifeBuoy,
  Send,
  User,
  Wallet,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import {
  EarnDonutChart,
  EarnErrorState,
  EarnSkeletonList,
  EarnStatusBadge,
  EarnWalletHeroCard,
} from '../../../components/user/PocketEarnUI';
import { USER_COLORS, USER_RADIUS } from '../../../theme/userTokens';

export default function UserDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-dashboard'],
    queryFn: userMobileService.getDashboard,
  });

  if (isLoading) return <EarnSkeletonList count={5} />;
  if (isError) return <EarnErrorState message="Unable to load your Pocket Earn home." onRetry={refetch} />;

  const wallet = data?.wallet || {};
  const leads = data?.leads || {};

  const shortcuts = [
    { label: 'Projects', icon: Briefcase, route: 'UserProjects' },
    { label: 'Refer Now', icon: Send, route: 'SubmitLead' },
    { label: 'Referrals', icon: ClipboardList, route: 'MyLeads' },
    { label: 'Wallet', icon: Wallet, route: 'UserWallet' },
    { label: 'Withdraw', icon: Banknote, route: 'UserWallet' },
    { label: 'Bank / UPI', icon: Landmark, route: 'BankDetails' },
    { label: 'Support', icon: LifeBuoy, route: 'Support' },
    { label: 'Profile', icon: User, route: 'UserProfile' },
  ];

  const leadCards = [
    { label: 'Total', value: leads.total ?? 0, color: USER_COLORS.primary },
    { label: 'Approved', value: leads.approved ?? 0, color: USER_COLORS.success },
    { label: 'Pending', value: leads.pending ?? 0, color: USER_COLORS.warning },
    { label: 'Rejected', value: leads.rejected ?? 0, color: USER_COLORS.danger },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* 1. Personalized Welcome Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <BrandLogo darkBackground={false} width={128} height={22} />
            <View style={styles.earnBadge}>
              <Text style={styles.earnBadgeText}>POCKET EARN</Text>
            </View>
          </View>
          <View style={styles.headerBottom}>
            <View style={{ flex: 1 }}>
              <Text style={styles.welcome} numberOfLines={1}>
                Hi, {user?.fullName || 'Partner'}
              </Text>
              <Text style={styles.refCode} numberOfLines={1}>
                {data?.referralCode ? `Referral ID: ${data.referralCode}` : 'Refer. Connect. Earn.'}
              </Text>
            </View>
            <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notifications')}>
              <Bell size={18} color={USER_COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate('UserProfile')}>
              <Text style={styles.avatarText}>{(user?.fullName || 'P').slice(0, 2).toUpperCase()}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2. Premium Emerald Wallet Overview */}
        <EarnWalletHeroCard
          label="Available Wallet Balance"
          amount={wallet.availableBalance ?? 0}
          subtitle={`Total Earned: ₹${wallet.totalEarned ?? 0} • Withdrawn: ₹${wallet.totalWithdrawn ?? 0}`}
          primaryLabel="Withdraw Funds"
          onPrimaryPress={() => navigation.navigate('UserWallet')}
          secondaryLabel="Submit Referral"
          onSecondaryPress={() => navigation.navigate('SubmitLead')}
        />

        {/* 3. Quick Actions Grid */}
        <View style={styles.quickBox}>
          <Text style={styles.secTitle}>Quick Actions</Text>
          <View style={styles.shortcutGrid}>
            {shortcuts.map(({ label, icon: Icon, route }) => (
              <TouchableOpacity key={label} style={styles.shortcutItem} onPress={() => navigation.navigate(route)}>
                <View style={styles.shortcutIcon}>
                  <Icon size={18} color={USER_COLORS.accent} />
                </View>
                <Text style={styles.shortcutLabel} numberOfLines={1}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 4. Referral Performance */}
        <View style={styles.leadRow}>
          {leadCards.map((c) => (
            <TouchableOpacity key={c.label} style={styles.leadCard} onPress={() => navigation.navigate('MyLeads')}>
              <Text style={[styles.leadVal, { color: c.color }]}>{c.value}</Text>
              <Text style={styles.leadLbl}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 5. Earnings Summary */}
        <EarnDonutChart
          title="Earnings Breakdown"
          segments={[
            { label: 'Available', value: wallet.availableBalance ?? 0, display: `₹${wallet.availableBalance ?? 0}`, color: USER_COLORS.primary },
            { label: 'Pending', value: wallet.pendingRewards ?? 0, display: `₹${wallet.pendingRewards ?? 0}`, color: USER_COLORS.warning },
            { label: 'Withdrawn', value: wallet.totalWithdrawn ?? 0, display: `₹${wallet.totalWithdrawn ?? 0}`, color: USER_COLORS.accent },
          ]}
        />

        {/* 6. Available Projects */}
        <View style={styles.sectionHeader}>
          <Text style={styles.secTitle}>Available Projects</Text>
          <TouchableOpacity onPress={() => navigation.navigate('UserProjects')}>
            <Text style={styles.linkText}>Explore All →</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
          {(data?.activeProjects || []).map((proj) => (
            <TouchableOpacity
              key={proj._id}
              activeOpacity={0.85}
              style={styles.projectCard}
              onPress={() => navigation.navigate('ProjectDetail', { id: proj._id, name: proj.name })}
            >
              <View style={styles.projTop}>
                <Text style={styles.projCode}>{proj.projectCode}</Text>
                {proj.effectiveReward ? (
                  <View style={styles.rewardPill}>
                    <Text style={styles.rewardPillText}>₹{proj.effectiveReward.amount}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.projName} numberOfLines={2}>
                {proj.name}
              </Text>
              <TouchableOpacity
                style={styles.projBtn}
                onPress={() => navigation.navigate('SubmitLead', { projectId: proj._id, projectName: proj.name })}
              >
                <Text style={styles.projBtnText}>Refer Now</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* 7. Recently Submitted Referrals */}
        <View style={styles.timelineCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.secTitle}>Recent Referrals</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyLeads')}>
              <Text style={styles.linkText}>View All →</Text>
            </TouchableOpacity>
          </View>
          {(data?.recentLeads || []).length ? (
            data.recentLeads.map((l) => (
              <TouchableOpacity
                key={l._id}
                activeOpacity={0.8}
                style={styles.timelineRow}
                onPress={() => navigation.navigate('LeadDetail', { leadId: l._id })}
              >
                <View style={styles.timelineDot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.timelineTitle}>{l.customer?.fullName}</Text>
                  <Text style={styles.timelineMeta}>{l.projectId?.name}</Text>
                </View>
                <EarnStatusBadge status={l.status} />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No referrals submitted yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: USER_COLORS.bg },
  container: { flex: 1, backgroundColor: USER_COLORS.bg, padding: 16 },
  headerCard: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: USER_COLORS.bg,
  },
  earnBadge: {
    backgroundColor: USER_COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  earnBadgeText: { fontSize: 10, fontWeight: '800', color: USER_COLORS.primary, letterSpacing: 0.5 },
  headerBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  welcome: { fontSize: 17, fontWeight: '800', color: USER_COLORS.textPrimary },
  refCode: { fontSize: 12, fontWeight: '600', color: USER_COLORS.accent, marginTop: 2 },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: USER_COLORS.bg,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: USER_COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 12, fontWeight: '800', color: USER_COLORS.white },
  quickBox: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  secTitle: { fontSize: 15, fontWeight: '800', color: USER_COLORS.primary, marginBottom: 10 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  shortcutItem: {
    width: '23%',
    backgroundColor: USER_COLORS.surfaceMuted,
    borderRadius: USER_RADIUS.md,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  shortcutIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: USER_COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  shortcutLabel: { fontSize: 10, fontWeight: '700', color: USER_COLORS.textPrimary },
  leadRow: { flexDirection: 'row', gap: 8, marginVertical: 14 },
  leadCard: {
    flex: 1,
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.md,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  leadVal: { fontSize: 18, fontWeight: '800' },
  leadLbl: { fontSize: 10, color: USER_COLORS.textSecondary, marginTop: 2, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  linkText: { fontSize: 12, fontWeight: '800', color: USER_COLORS.accent },
  projectCard: {
    width: 204,
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
    justifyContent: 'space-between',
  },
  projTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  projCode: { fontSize: 10, fontWeight: '800', color: USER_COLORS.textSecondary },
  rewardPill: { backgroundColor: USER_COLORS.accentSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  rewardPillText: { fontSize: 11, fontWeight: '800', color: USER_COLORS.primary },
  projName: { fontSize: 14, fontWeight: '800', color: USER_COLORS.textPrimary, marginTop: 6, marginBottom: 12 },
  projBtn: { backgroundColor: USER_COLORS.accent, borderRadius: USER_RADIUS.sm, paddingVertical: 9, alignItems: 'center' },
  projBtnText: { fontSize: 12, fontWeight: '800', color: USER_COLORS.white },
  timelineCard: {
    backgroundColor: USER_COLORS.surface,
    borderRadius: USER_RADIUS.lg,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: USER_COLORS.borderMuted,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: USER_COLORS.bg,
  },
  timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: USER_COLORS.accent },
  timelineTitle: { fontSize: 13, fontWeight: '700', color: USER_COLORS.textPrimary },
  timelineMeta: { fontSize: 11, color: USER_COLORS.textSecondary },
  emptyText: { fontSize: 12, color: USER_COLORS.textSecondary },
});
