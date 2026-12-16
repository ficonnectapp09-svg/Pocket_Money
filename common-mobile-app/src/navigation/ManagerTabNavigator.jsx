import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, ClipboardList, ShieldCheck, Activity, User } from 'lucide-react-native';
import ManagerDashboardScreen from '../modules/manager/dashboard/screens/ManagerDashboardScreen';
import LeadQueueScreen from '../modules/manager/leads/screens/LeadQueueScreen';
import BankVerificationScreen from '../modules/manager/bank-verification/BankVerificationScreen';
import ManagerActivityScreen from '../modules/manager/activity/ManagerActivityScreen';
import ManagerProfileScreen from '../modules/manager/profile/ManagerProfileScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

export default function ManagerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        tabBarActiveTintColor: COLORS.navy,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.border, height: 64, paddingBottom: 8 },
        headerLeft: () => (
          <HeaderBackButton
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('ManagerDashboard');
              }
            }}
          />
        ),
      })}
    >
      <Tab.Screen
        name="ManagerDashboard"
        component={ManagerDashboardScreen}
        options={{ title: 'Home', headerShown: false, headerLeft: undefined, tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} /> }}
      />
      <Tab.Screen
        name="LeadQueue"
        component={LeadQueueScreen}
        options={{ title: 'Leads', tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
      <Tab.Screen
        name="BankVerification"
        component={BankVerificationScreen}
        options={{ title: 'Bank Verify', tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ManagerActivity"
        component={ManagerActivityScreen}
        options={{ title: 'Activity', tabBarIcon: ({ color, size }) => <Activity color={color} size={size} /> }}
      />
      <Tab.Screen
        name="ManagerProfile"
        component={ManagerProfileScreen}
        options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
