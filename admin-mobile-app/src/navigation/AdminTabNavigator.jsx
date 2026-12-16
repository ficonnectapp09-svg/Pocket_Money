import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, ClipboardList, Briefcase, Wallet, Menu } from 'lucide-react-native';
import DashboardScreen from '../modules/dashboard/DashboardScreen';
import LeadsScreen from '../modules/leads/LeadsScreen';
import ProjectsScreen from '../modules/projects/ProjectsScreen';
import WithdrawalsScreen from '../modules/withdrawals/WithdrawalsScreen';
import MoreScreen from '../modules/settings/MoreScreen';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

export default function AdminTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.navy,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.border, height: 62, paddingBottom: 8 },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{ title: 'Home', tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} /> }}
      />
      <Tab.Screen
        name="LeadsTab"
        component={LeadsScreen}
        options={{ title: 'Leads', tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ProjectsTab"
        component={ProjectsScreen}
        options={{ title: 'Projects', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <Tab.Screen
        name="FinanceTab"
        component={WithdrawalsScreen}
        options={{ title: 'Finance', tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} /> }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{ title: 'More', tabBarIcon: ({ color, size }) => <Menu color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
