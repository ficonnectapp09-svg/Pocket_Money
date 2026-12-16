import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Award,
  Banknote,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ChevronRight,
  ClipboardList,
  Crown,
  FolderOpen,
  Layers,
  LifeBuoy,
  LogOut,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS } from '../../theme/tokens';

const SECTIONS = [
  {
    title: 'Catalog & Rewards',
    items: [
      { label: 'Categories', sub: 'Manage referral categories', route: 'Categories', icon: FolderOpen },
      { label: 'Projects', sub: 'Active, draft & paused offers', route: 'Projects', icon: Briefcase },
      { label: 'Dynamic Rewards', sub: 'Project & category reward rules', route: 'Rewards', icon: Award },
      { label: 'Partners', sub: 'Partner organizations', route: 'Partners', icon: Building2 },
    ],
  },
  {
    title: 'People & Leads',
    items: [
      { label: 'Single Manager', sub: 'Common verification manager', route: 'Manager', icon: UserCheck },
      { label: 'Users', sub: 'Registered partners & status', route: 'Users', icon: Users },
      { label: 'All Leads', sub: 'Platform-wide lead tracking', route: 'Leads', icon: ClipboardList },
    ],
  },
  {
    title: 'Finance & Payouts',
    items: [
      { label: 'Wallets & Ledger', sub: 'Balances & immutable ledger', route: 'WalletOverview', icon: Wallet },
      { label: 'Withdrawals', sub: 'Approve & record manual payouts', route: 'Withdrawals', icon: Banknote },
      { label: 'Financial Reports', sub: 'Platform earnings & payout metrics', route: 'Reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Governance & Support',
    items: [
      { label: 'Notifications', sub: 'System alerts & updates', route: 'Notifications', icon: Bell },
      { label: 'Support Tickets', sub: 'User helpdesk & replies', route: 'Support', icon: LifeBuoy },
      { label: 'Audit Logs', sub: 'Read-only security trail', route: 'AuditLogs', icon: ShieldAlert },
      { label: 'Platform Settings', sub: 'Withdrawal limits & support info', route: 'Settings', icon: Settings },
    ],
  },
];

export default function MoreScreen({ navigation }) {
  const { user, logout } = useAuth();

  const initials = String(user?.fullName || 'SA')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Admin Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.adminName}>{user?.fullName || 'Super Admin'}</Text>
          <Text style={styles.adminEmail}>{user?.email || 'admin@pocketmoney.in'}</Text>
        </View>
        <View style={styles.badge}>
          <Crown size={12} color={COLORS.navy} />
          <Text style={styles.badgeText}>ADMIN</Text>
        </View>
      </View>

      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.sectionWrap}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.card}>
            {section.items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={item.route}
                  activeOpacity={0.75}
                  style={[styles.row, idx === section.items.length - 1 && { borderBottomWidth: 0 }]}
                  onPress={() => navigation.navigate(item.route)}
                >
                  <View style={styles.iconPill}>
                    <Icon size={18} color={COLORS.navy} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>{item.label}</Text>
                    <Text style={styles.sub}>{item.sub}</Text>
                  </View>
                  <ChevronRight size={17} color={COLORS.textSecondary} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      <TouchableOpacity activeOpacity={0.8} style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={18} color={COLORS.danger} />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 16,
    marginBottom: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  adminName: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  adminEmail: { fontSize: 12, color: '#CBD5E1', marginTop: 2 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 10, fontWeight: '800', color: COLORS.navy },
  sectionWrap: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 6,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  sub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
});
