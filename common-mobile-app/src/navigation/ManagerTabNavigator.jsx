import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, ClipboardList, ShieldCheck, Activity, User } from 'lucide-react-native';
import ManagerDashboardScreen from '../modules/manager/dashboard/screens/ManagerDashboardScreen';
import LeadQueueScreen from '../modules/manager/leads/screens/LeadQueueScreen';
import BankVerificationScreen from '../modules/manager/bank-verification/BankVerificationScreen';
import ManagerActivityScreen from '../modules/manager/activity/ManagerActivityScreen';
import ManagerProfileScreen from '../modules/manager/profile/ManagerProfileScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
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

export default function ManagerTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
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
        headerStyle: {
          backgroundColor: COLORS.white,
          elevation: 1,
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 3,
        },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
        headerTintColor: COLORS.navy,
        headerLeftContainerStyle: { paddingLeft: 4 },
        headerRightContainerStyle: { paddingRight: 12 },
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
        options={{
          title: 'Home',
          headerShown: false,
          headerLeft: undefined,
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><LayoutDashboard color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="LeadQueue"
        component={LeadQueueScreen}
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><ClipboardList color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="BankVerification"
        component={BankVerificationScreen}
        options={{
          title: 'Bank Verify',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><ShieldCheck color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="ManagerActivity"
        component={ManagerActivityScreen}
        options={{
          title: 'Activity',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><Activity color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="ManagerProfile"
        component={ManagerProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><User color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
