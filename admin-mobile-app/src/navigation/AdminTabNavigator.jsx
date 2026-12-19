import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, ClipboardList, Briefcase, Wallet, Menu } from 'lucide-react-native';
import DashboardScreen from '../modules/dashboard/DashboardScreen';
import LeadsScreen from '../modules/leads/LeadsScreen';
import ProjectsScreen from '../modules/projects/ProjectsScreen';
import WithdrawalsScreen from '../modules/withdrawals/WithdrawalsScreen';
import MoreScreen from '../modules/settings/MoreScreen';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

function TabIconWrap({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: 14,
        backgroundColor: focused ? '#FEF3C7' : 'transparent',
        borderTopWidth: focused ? 2 : 0,
        borderTopColor: COLORS.yellow,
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
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.navy,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardScreen}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><LayoutDashboard color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="LeadsTab"
        component={LeadsScreen}
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><ClipboardList color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="ProjectsTab"
        component={ProjectsScreen}
        options={{
          title: 'Projects',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><Briefcase color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="FinanceTab"
        component={WithdrawalsScreen}
        options={{
          title: 'Finance',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><Wallet color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="MoreTab"
        component={MoreScreen}
        options={{
          title: 'More',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><Menu color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
