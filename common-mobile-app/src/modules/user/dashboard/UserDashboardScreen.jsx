import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  Briefcase,
  Send,
  ClipboardList,
  Wallet,
  Banknote,
  Landmark,
  LifeBuoy,
  FolderOpen,
} from 'lucide-react-native';
import { userMobileService } from '../../manager/leads/services/mobileApi';
import { useAuth } from '../../../context/AuthContext';
import BrandLogo from '../../../components/common/BrandLogo';
import { BalanceCard, DonutChart, StatusBadge } from '../../../components/common/BankingUI';
import { COLORS, RADIUS } from '../../../theme/tokens';

export default function UserDashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['common-user-dashboard'],
    queryFn: userMobileService.getDashboard,
  });

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} size="large" color={COLORS.navy} />;

  const wallet = data?.wallet || {};
  const leads = data?.leads || {};

  const shortcuts = [
    { label: 'Projects', icon: Briefcase, route: 'UserProjects' },
    { label: 'Submit Lead', icon: Send, route: 'SubmitLeadPicker' },
    { label: 'My Leads', icon: ClipboardList, route: 'MyLeads' },
    { label: 'Wallet', icon: Wallet, route: 'UserWallet' },
    { label: 'Withdraw', icon: Banknote, route: 'UserWallet' },
    { label: 'Bank / UPI', icon: Landmark, route: 'BankDetails' },
    { label: 'Support', icon: LifeBuoy, route: 'Support' },
    { label: 'Categories', icon: FolderOpen, route: 'Categories' },
  ];

  const leadCards = [
    { label: 'Total', value: leads.total ?? 0, color: COLORS.navy },
    { label: 'Approved', value: leads.approved ?? 0, color: COLORS.success },
    { label: 'Pending', value: leads.pending ?? 0, color: COLORS.warning },
    { label: 'Rejected', value: leads.rejected ?? 0, color: COLORS.danger },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      >
        {/* Top Welcome Section */}
        <View style={styles.topHeader}>
          <View>
            <BrandLogo darkBackground={false} width={145} height={26} />
            <Text style={styles.welcome}>Welcome Back, {user?.fullName || 'Partner'}</Text>
            {data?.referralCode ? (
              <Text style={styles.refCode}>Referral ID: {data.referralCode}</Text>
            ) : null}
          </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Bell size={18} color={COLORS.navy} />
        </TouchableOpacity>
      </View>

      {/* Main Deep Navy Wallet Card */}
      <BalanceCard
        label="Available Wallet Balance"
        amount={wallet.availableBalance ?? 0}
        subtitle={`Total Earned: ₹${wallet.totalEarned ?? 0} • Withdrawn: ₹${wallet.totalWithdrawn ?? 0}`}
        primaryLabel="Withdraw"
        onPrimaryPress={() => navigation.navigate('UserWallet')}
        secondaryLabel="View Wallet"
        onSecondaryPress={() => navigation.navigate('UserWallet')}
      />

      {/* Soft Mint Quick Action Grid */}
      <View style={styles.mintSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.shortcutGrid}>
          {shortcuts.map(({ label, icon: Icon, route }) => (
            <TouchableOpacity key={label} style={styles.shortcutItem} onPress={() => navigation.navigate(route)}>
              <View style={styles.shortcutIcon}>
                <Icon size={18} color={COLORS.navy} />
              </View>
              <Text style={styles.shortcutLabel} numberOfLines={1}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 4 Compact Lead Overview Cards */}
      <View style={styles.leadRow}>
        {leadCards.map((c) => (
          <View key={c.label} style={styles.leadCard}>
            <Text style={[styles.leadVal, { color: c.color }]}>{c.value}</Text>
            <Text style={styles.leadLbl}>{c.label}</Text>
          </View>
        ))}
      </View>

      {/* Earnings Analytics Donut Chart */}
      <DonutChart
        title="Earnings Breakdown"
        segments={[
          { label: 'Available', value: wallet.availableBalance ?? 0, display: `₹${wallet.availableBalance ?? 0}`, color: COLORS.navy },
          { label: 'Pending', value: wallet.pendingRewards ?? 0, display: `₹${wallet.pendingRewards ?? 0}`, color: COLORS.yellow },
          { label: 'Withdrawn', value: wallet.totalWithdrawn ?? 0, display: `₹${wallet.totalWithdrawn ?? 0}`, color: COLORS.success },
        ]}
      />

      {/* Horizontally Scrollable Active Projects */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Active Projects</Text>
        <TouchableOpacity onPress={() => navigation.navigate('UserProjects')}>
          <Text style={styles.linkText}>See all</Text>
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
            <Text style={styles.projCode}>
              {proj.categoryId?.name || proj.projectCode}
              {proj.effectiveReward ? ` • ₹${proj.effectiveReward.amount}` : ''}
            </Text>
            <Text style={styles.projName} numberOfLines={2}>{proj.name}</Text>
            <TouchableOpacity
              style={styles.projBtn}
              onPress={() => navigation.navigate('SubmitLead', { projectId: proj._id, projectName: proj.name })}
            >
              <Text style={styles.projBtnText}>Refer Now</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recent Activities Timeline */}
      <View style={styles.timelineCard}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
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
              <StatusBadge status={l.status} />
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
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  welcome: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  refCode: { fontSize: 11, fontWeight: '600', color: COLORS.blue, marginTop: 2 },
  notifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  mintSection: { backgroundColor: COLORS.mint, borderRadius: RADIUS.lg, padding: 16, marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  shortcutItem: { width: '23%', backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingVertical: 11, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  shortcutIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  shortcutLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textPrimary },
  leadRow: { flexDirection: 'row', gap: 8, marginVertical: 16 },
  leadCard: { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  leadVal: { fontSize: 18, fontWeight: '800' },
  leadLbl: { fontSize: 10, color: COLORS.textSecondary, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 8 },
  linkText: { fontSize: 12, fontWeight: '700', color: COLORS.blue },
  projectCard: { width: 190, backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 14, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'space-between' },
  projCode: { fontSize: 10, fontWeight: '700', color: COLORS.blue },
  projName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4, marginBottom: 12 },
  projBtn: { backgroundColor: COLORS.yellow, borderRadius: RADIUS.sm, paddingVertical: 8, alignItems: 'center' },
  projBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  timelineCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 16, marginTop: 16, borderWidth: 1, borderColor: COLORS.border },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.yellow },
  timelineTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  timelineMeta: { fontSize: 11, color: COLORS.textSecondary },
  emptyText: { fontSize: 12, color: COLORS.textSecondary },
});
