import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Briefcase, ClipboardList, Home, User, Wallet } from 'lucide-react-native';
import UserDashboardScreen from '../modules/user/dashboard/UserDashboardScreen';
import ProjectsScreen from '../modules/user/projects/ProjectsScreen';
import MyLeadsScreen from '../modules/user/leads/MyLeadsScreen';
import WalletScreen from '../modules/user/wallet/WalletScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import { USER_COLORS } from '../theme/userTokens';

const Tab = createBottomTabNavigator();

function EarnTabIcon({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: focused ? USER_COLORS.accentSoft : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

export default function UserTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: USER_COLORS.primary,
        tabBarInactiveTintColor: USER_COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: USER_COLORS.surface,
          borderTopColor: USER_COLORS.borderMuted,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        headerStyle: {
          backgroundColor: USER_COLORS.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: USER_COLORS.borderMuted,
        },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: USER_COLORS.primary },
        headerTintColor: USER_COLORS.primary,
      }}
    >
      <Tab.Screen
        name="UserDashboard"
        component={UserDashboardScreen}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <EarnTabIcon focused={focused}>
              <Home color={focused ? USER_COLORS.accent : color} size={size} />
            </EarnTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserProjects"
        component={ProjectsScreen}
        options={{
          title: 'Projects',
          tabBarIcon: ({ color, size, focused }) => (
            <EarnTabIcon focused={focused}>
              <Briefcase color={focused ? USER_COLORS.accent : color} size={size} />
            </EarnTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="MyLeads"
        component={MyLeadsScreen}
        options={{
          title: 'Referrals',
          tabBarIcon: ({ color, size, focused }) => (
            <EarnTabIcon focused={focused}>
              <ClipboardList color={focused ? USER_COLORS.accent : color} size={size} />
            </EarnTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserWalletTab"
        component={WalletScreen}
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, size, focused }) => (
            <EarnTabIcon focused={focused}>
              <Wallet color={focused ? USER_COLORS.accent : color} size={size} />
            </EarnTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <EarnTabIcon focused={focused}>
              <User color={focused ? USER_COLORS.accent : color} size={size} />
            </EarnTabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
