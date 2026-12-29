import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, ClipboardList, LayoutDashboard, ShieldCheck, User } from 'lucide-react-native';
import ManagerDashboardScreen from '../modules/manager/dashboard/screens/ManagerDashboardScreen';
import LeadQueueScreen from '../modules/manager/leads/screens/LeadQueueScreen';
import BankVerificationScreen from '../modules/manager/bank-verification/BankVerificationScreen';
import ManagerActivityScreen from '../modules/manager/activity/ManagerActivityScreen';
import ManagerProfileScreen from '../modules/manager/profile/ManagerProfileScreen';
import { MGR_COLORS } from '../theme/managerTokens';

const Tab = createBottomTabNavigator();

function OpsTabIcon({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 12,
        backgroundColor: focused ? MGR_COLORS.accentSoft : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

export default function ManagerTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: MGR_COLORS.accent,
        tabBarInactiveTintColor: MGR_COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: MGR_COLORS.surface,
          borderTopColor: MGR_COLORS.borderMuted,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        headerStyle: {
          backgroundColor: MGR_COLORS.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: MGR_COLORS.borderMuted,
        },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
        headerTintColor: MGR_COLORS.primary,
      }}
    >
      <Tab.Screen
        name="ManagerDashboard"
        component={ManagerDashboardScreen}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <OpsTabIcon focused={focused}>
              <LayoutDashboard color={color} size={size} />
            </OpsTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="LeadQueue"
        component={LeadQueueScreen}
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <OpsTabIcon focused={focused}>
              <ClipboardList color={color} size={size} />
            </OpsTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="BankVerification"
        component={BankVerificationScreen}
        options={{
          title: 'Bank Verify',
          tabBarIcon: ({ color, size, focused }) => (
            <OpsTabIcon focused={focused}>
              <ShieldCheck color={color} size={size} />
            </OpsTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="ManagerActivity"
        component={ManagerActivityScreen}
        options={{
          title: 'Activity',
          tabBarIcon: ({ color, size, focused }) => (
            <OpsTabIcon focused={focused}>
              <Activity color={color} size={size} />
            </OpsTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="ManagerProfile"
        component={ManagerProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <OpsTabIcon focused={focused}>
              <User color={color} size={size} />
            </OpsTabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
