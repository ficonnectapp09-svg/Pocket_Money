import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Banknote, ClipboardList, LayoutDashboard, Menu, Users } from 'lucide-react-native';
import DashboardScreen from '../modules/dashboard/DashboardScreen';
import LeadsScreen from '../modules/leads/LeadsScreen';
import WithdrawalsScreen from '../modules/withdrawals/WithdrawalsScreen';
import UsersScreen from '../modules/users/UsersScreen';
import MoreScreen from '../modules/settings/MoreScreen';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

function ExecTabIcon({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 10,
        backgroundColor: focused ? COLORS.accentSoft : 'transparent',
        borderTopWidth: focused ? 2 : 0,
        borderTopColor: COLORS.accent,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

export default function AdminTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: COLORS.surface, elevation: 0, shadowOpacity: 0 },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: COLORS.primary },
        headerTintColor: COLORS.primary,
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => navigation.getParent()?.openDrawer?.()}
            style={{ paddingHorizontal: 14, paddingVertical: 8 }}
            accessibilityLabel="Open menu"
          >
            <Menu color={COLORS.primary} size={22} />
          </TouchableOpacity>
        ),
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
      })}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <ExecTabIcon focused={focused}>
              <LayoutDashboard color={color} size={size} />
            </ExecTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="LeadsTab"
        component={LeadsScreen}
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <ExecTabIcon focused={focused}>
              <ClipboardList color={color} size={size} />
            </ExecTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="FinanceTab"
        component={WithdrawalsScreen}
        options={{
          title: 'Withdrawals',
          tabBarIcon: ({ color, size, focused }) => (
            <ExecTabIcon focused={focused}>
              <Banknote color={color} size={size} />
            </ExecTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UsersTab"
        component={UsersScreen}
        options={{
          title: 'Users',
          tabBarIcon: ({ color, size, focused }) => (
            <ExecTabIcon focused={focused}>
              <Users color={color} size={size} />
            </ExecTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{
          title: 'More',
          tabBarIcon: ({ color, size, focused }) => (
            <ExecTabIcon focused={focused}>
              <Menu color={color} size={size} />
            </ExecTabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
