import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, Briefcase, Plus, ClipboardList, User } from 'lucide-react-native';
import UserDashboardScreen from '../modules/user/dashboard/UserDashboardScreen';
import ProjectsScreen from '../modules/user/projects/ProjectsScreen';
import SubmitLeadScreen from '../modules/user/leads/SubmitLeadScreen';
import MyLeadsScreen from '../modules/user/leads/MyLeadsScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

function TabIconWrap({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 12,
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

export default function UserTabNavigator() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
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
      }}
    >
      <Tab.Screen
        name="UserDashboard"
        component={UserDashboardScreen}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><LayoutDashboard color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="UserProjects"
        component={ProjectsScreen}
        options={{
          title: 'Projects',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><Briefcase color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="SubmitLeadPicker"
        component={SubmitLeadScreen}
        options={{
          title: 'Submit',
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: focused ? COLORS.navy : COLORS.yellow,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -12,
                borderWidth: 2,
                borderColor: focused ? COLORS.yellow : COLORS.navy,
              }}
            >
              <Plus color={focused ? COLORS.yellow : COLORS.navy} size={22} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="MyLeads"
        component={MyLeadsScreen}
        options={{
          title: 'Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconWrap focused={focused}><ClipboardList color={color} size={size} /></TabIconWrap>
          ),
        }}
      />
      <Tab.Screen
        name="UserProfile"
        component={UserProfileScreen}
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
