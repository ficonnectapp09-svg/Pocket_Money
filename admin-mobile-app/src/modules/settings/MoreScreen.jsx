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
    title: 'Priority Operations',
    items: [
      { label: 'Leads', sub: 'Platform-wide lead tracking', route: 'Leads', icon: ClipboardList },
      { label: 'Withdrawals', sub: 'Approve & record UTR payouts', route: 'Withdrawals', icon: Banknote },
      { label: 'Users', sub: 'Registered partners & status', route: 'Users', icon: Users },
      { label: 'Single Manager', sub: 'Common verification manager', route: 'Manager', icon: UserCheck },
    ],
  },
  {
    title: 'Catalog & Finance',
    items: [
      { label: 'Projects', sub: 'Active, draft & paused offers', route: 'Projects', icon: Briefcase },
      { label: 'Dynamic Rewards', sub: 'Project reward rules', route: 'Rewards', icon: Award },
      { label: 'Wallets & Ledger', sub: 'Balances & audit ledger', route: 'WalletOverview', icon: Wallet },
      { label: 'Partners', sub: 'Partner organizations', route: 'Partners', icon: Building2 },
      { label: 'Financial Reports', sub: 'Payout & lead analytics', route: 'Reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Governance & System',
    items: [
      { label: 'Notifications', sub: 'Alerts & activity feed', route: 'Notifications', icon: Bell },
      { label: 'Support Tickets', sub: 'User queries & resolution', route: 'Support', icon: LifeBuoy },
      { label: 'Audit Logs', sub: 'Immutable admin trail', route: 'AuditLogs', icon: ShieldAlert },
      { label: 'Settings & Security', sub: 'Config & password change', route: 'Settings', icon: Settings },
    ],
  },
];

export default function MoreScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={styles.execProfile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.fullName || 'SA').slice(0, 2).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.fullName || 'Super Admin'}</Text>
          <Text style={styles.email}>{user?.email || 'admin@pocketmoney.in'}</Text>
        </View>
        <View style={styles.rolePill}>
          <Text style={styles.rolePillText}>EXECUTIVE PRO</Text>
        </View>
      </View>

      {SECTIONS.map((sec) => (
        <View key={sec.title} style={styles.section}>
          <Text style={styles.secTitle}>{sec.title}</Text>
          <View style={styles.card}>
            {sec.items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <TouchableOpacity
                  key={item.route}
                  style={[styles.row, idx === sec.items.length - 1 && { borderBottomWidth: 0 }]}
                  onPress={() => navigation.navigate(item.route)}
                >
                  <View style={styles.iconBox}>
                    <Icon size={17} color={COLORS.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowLabel}>{item.label}</Text>
                    <Text style={styles.rowSub}>{item.sub}</Text>
                  </View>
                  <ChevronRight size={17} color={COLORS.textSecondary} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() =>
          Alert.alert('Logout', 'Sign out of Super Admin Console?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
          ])
        }
      >
        <LogOut size={17} color={COLORS.danger} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  execProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: 16,
    marginBottom: 18,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  email: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  rolePill: {
    backgroundColor: 'rgba(37, 99, 235, 0.24)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rolePillText: { fontSize: 9, fontWeight: '800', color: '#93C5FD', letterSpacing: 0.5 },
  section: { marginBottom: 16 },
  secTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.bg,
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  rowSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
});
