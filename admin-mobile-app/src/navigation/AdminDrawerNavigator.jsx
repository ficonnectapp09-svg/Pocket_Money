import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createDrawerNavigator } from '@react-navigation/drawer';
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
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react-native';
import AdminTabNavigator from './AdminTabNavigator';
import CategoriesScreen from '../modules/categories/CategoriesScreen';
import ProjectsScreen from '../modules/projects/ProjectsScreen';
import RewardsScreen from '../modules/rewards/RewardsScreen';
import ManagerScreen from '../modules/manager/ManagerScreen';
import UsersScreen from '../modules/users/UsersScreen';
import LeadsScreen from '../modules/leads/LeadsScreen';
import WalletOverviewScreen from '../modules/wallet/WalletOverviewScreen';
import WithdrawalsScreen from '../modules/withdrawals/WithdrawalsScreen';
import PartnersScreen from '../modules/partners/PartnersScreen';
import ReportsScreen from '../modules/reports/ReportsScreen';
import NotificationsScreen from '../modules/notifications/NotificationsScreen';
import SupportScreen from '../modules/support/SupportScreen';
import AuditLogsScreen from '../modules/audit-logs/AuditLogsScreen';
import SettingsScreen from '../modules/settings/SettingsScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/tokens';

const SIDEBAR = {
  primaryNavy: '#062B50',
  deepNavy: '#031D36',
  secondaryBlue: '#104A78',
  yellow: '#FFC900',
  white: '#FFFFFF',
  mutedWhite: '#D7E3EF',
  logoutRed: '#F04458',
};

const MENU_ITEMS = [
  { name: 'Home', label: 'Dashboard', icon: LayoutDashboard },
  { name: 'Categories', label: 'Categories', icon: FolderOpen },
  { name: 'Projects', label: 'Projects', icon: Briefcase },
  { name: 'Rewards', label: 'Dynamic Rewards', icon: Award },
  { name: 'Manager', label: 'Single Manager', icon: UserCheck },
  { name: 'Users', label: 'Users', icon: Users },
  { name: 'Leads', label: 'Leads', icon: ClipboardList },
  { name: 'WalletOverview', label: 'Wallets & Ledger', icon: Wallet },
  { name: 'Withdrawals', label: 'Withdrawals', icon: Banknote },
  { name: 'Partners', label: 'Partners', icon: Building2 },
  { name: 'Reports', label: 'Financial Reports', icon: BarChart3 },
  { name: 'Notifications', label: 'Notifications', icon: Bell },
  { name: 'Support', label: 'Support', icon: LifeBuoy },
  { name: 'AuditLogs', label: 'Audit Logs', icon: ShieldAlert },
  { name: 'Settings', label: 'Settings', icon: Settings },
];

const Drawer = createDrawerNavigator();

function CustomDrawerContent({ state, navigation }) {
  const { user, logout } = useAuth();
  const activeRouteName = state.routes[state.index]?.name;

  const fullName = user?.fullName || 'Super Admin';
  const initials = fullName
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
    <View style={styles.drawerRoot}>
      {/* Fixed Premium Profile Header */}
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.headerContainer}>
          <View style={styles.decorCircleLarge} />
          <View style={styles.decorCircleSmall} />

          <BrandLogo darkBackground width={166} height={28} />

          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials || 'SA'}</Text>
            </View>
            <View style={styles.profileTextWrap}>
              <Text style={styles.adminName} numberOfLines={1}>
                {fullName}
              </Text>
              <Text style={styles.adminEmail} numberOfLines={1}>
                {user?.email || ''}
              </Text>
            </View>
          </View>

          <View style={styles.roleBadge}>
            <Crown color={SIDEBAR.yellow} size={13} />
            <Text style={styles.roleBadgeText}>SUPER ADMIN CONTROL</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Independent Scrollable Navigation Menu */}
      <ScrollView
        style={styles.menuScroll}
        contentContainerStyle={styles.menuContent}
        showsVerticalScrollIndicator={false}
      >
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRouteName === item.name;
          return (
            <TouchableOpacity
              key={item.name}
              activeOpacity={0.8}
              onPress={() => {
                navigation.navigate(item.name);
                navigation.closeDrawer();
              }}
              style={[styles.menuItem, isActive && styles.menuItemActive]}
            >
              <View style={styles.menuLeft}>
                <Icon
                  size={18}
                  color={isActive ? SIDEBAR.primaryNavy : SIDEBAR.mutedWhite}
                  strokeWidth={isActive ? 2.4 : 2}
                />
                <Text
                  style={[styles.menuLabel, isActive && styles.menuLabelActive]}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </View>
              <ChevronRight
                size={16}
                color={isActive ? SIDEBAR.primaryNavy : 'rgba(215, 227, 239, 0.45)'}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Fixed Bottom Logout Section */}
      <SafeAreaView edges={['bottom']} style={styles.footerSafe}>
        <View style={styles.footerDivider} />
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <View style={styles.logoutIconWrap}>
            <LogOut color={SIDEBAR.logoutRed} size={18} />
          </View>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

export default function AdminDrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation, route }) => ({
        headerTintColor: COLORS.navy,
        headerStyle: { backgroundColor: COLORS.white },
        drawerStyle: { width: 300, backgroundColor: SIDEBAR.primaryNavy },
        overlayColor: 'rgba(3, 29, 54, 0.58)',
        headerLeft:
          route.name === 'Home'
            ? undefined
            : () => (
                <HeaderBackButton
                  onPress={() => {
                    if (navigation.canGoBack()) {
                      navigation.goBack();
                    } else {
                      navigation.navigate('Home');
                    }
                  }}
                />
              ),
      })}
    >
      <Drawer.Screen name="Home" component={AdminTabNavigator} options={{ title: 'Forge India Connect' }} />
      <Drawer.Screen name="Categories" component={CategoriesScreen} />
      <Drawer.Screen name="Projects" component={ProjectsScreen} />
      <Drawer.Screen name="Rewards" component={RewardsScreen} options={{ title: 'Dynamic Rewards' }} />
      <Drawer.Screen name="Manager" component={ManagerScreen} options={{ title: 'Single Manager' }} />
      <Drawer.Screen name="Users" component={UsersScreen} />
      <Drawer.Screen name="Leads" component={LeadsScreen} />
      <Drawer.Screen name="WalletOverview" component={WalletOverviewScreen} options={{ title: 'Wallets & Ledger' }} />
      <Drawer.Screen name="Withdrawals" component={WithdrawalsScreen} />
      <Drawer.Screen name="Partners" component={PartnersScreen} />
      <Drawer.Screen name="Reports" component={ReportsScreen} options={{ title: 'Financial Reports' }} />
      <Drawer.Screen name="Notifications" component={NotificationsScreen} />
      <Drawer.Screen name="Support" component={SupportScreen} />
      <Drawer.Screen name="AuditLogs" component={AuditLogsScreen} options={{ title: 'Audit Logs' }} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerRoot: {
    flex: 1,
    backgroundColor: SIDEBAR.primaryNavy,
  },
  headerSafe: {
    backgroundColor: SIDEBAR.deepNavy,
  },
  headerContainer: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 18,
    backgroundColor: SIDEBAR.deepNavy,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  decorCircleLarge: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255, 201, 0, 0.07)',
    top: -36,
    right: -34,
  },
  decorCircleSmall: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 201, 0, 0.09)',
    bottom: -18,
    right: 48,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: SIDEBAR.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '800',
    color: SIDEBAR.deepNavy,
  },
  profileTextWrap: {
    flex: 1,
  },
  adminName: {
    fontSize: 15,
    fontWeight: '800',
    color: SIDEBAR.white,
  },
  adminEmail: {
    fontSize: 12,
    color: SIDEBAR.mutedWhite,
    marginTop: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SIDEBAR.secondaryBlue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 201, 0, 0.3)',
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: SIDEBAR.yellow,
    letterSpacing: 0.7,
  },
  menuScroll: {
    flex: 1,
  },
  menuContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    minHeight: 46,
  },
  menuItemActive: {
    backgroundColor: SIDEBAR.yellow,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: SIDEBAR.mutedWhite,
  },
  menuLabelActive: {
    color: SIDEBAR.primaryNavy,
    fontWeight: '800',
  },
  footerSafe: {
    backgroundColor: SIDEBAR.deepNavy,
  },
  footerDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  logoutIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(240, 68, 88, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '800',
    color: SIDEBAR.logoutRed,
  },
});
