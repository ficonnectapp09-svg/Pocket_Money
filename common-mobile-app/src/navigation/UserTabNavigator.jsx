import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Briefcase, Home, User, Users, Wallet } from 'lucide-react-native';
import UserDashboardScreen from '../modules/user/dashboard/UserDashboardScreen';
import ProjectsScreen from '../modules/user/projects/ProjectsScreen';
import MyLeadsScreen from '../modules/user/leads/MyLeadsScreen';
import WalletScreen from '../modules/user/wallet/WalletScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import { USER_COLORS } from '../theme/userTokens';

const Tab = createBottomTabNavigator();

function NavTabIcon({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 5,
        borderRadius: 12,
        backgroundColor: focused ? '#FEF3C7' : 'transparent',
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
        tabBarActiveTintColor: '#D97706',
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
            <NavTabIcon focused={focused}>
              <Home color={focused ? '#D97706' : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserProjects"
        component={ProjectsScreen}
        options={{
          title: 'Projects',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <Briefcase color={focused ? '#D97706' : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="MyLeads"
        component={MyLeadsScreen}
        options={{
          title: 'Referrals',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <Users color={focused ? '#D97706' : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserWalletTab"
        component={WalletScreen}
        options={{
          title: 'Wallet',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <Wallet color={focused ? '#D97706' : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <User color={focused ? '#D97706' : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
}
