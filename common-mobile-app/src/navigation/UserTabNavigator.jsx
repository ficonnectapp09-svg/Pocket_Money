import React from 'react';
import { View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LayoutDashboard, Briefcase, Plus, ClipboardList, User } from 'lucide-react-native';
import UserDashboardScreen from '../modules/user/dashboard/UserDashboardScreen';
import ProjectsScreen from '../modules/user/projects/ProjectsScreen';
import SubmitLeadScreen from '../modules/user/leads/SubmitLeadScreen';
import MyLeadsScreen from '../modules/user/leads/MyLeadsScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import { COLORS } from '../theme/tokens';

const Tab = createBottomTabNavigator();

export default function UserTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.navy,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: { backgroundColor: COLORS.white, borderTopColor: COLORS.border, height: 66, paddingBottom: 8 },
      }}
    >
      <Tab.Screen
        name="UserDashboard"
        component={UserDashboardScreen}
        options={{ title: 'Home', headerShown: false, tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} /> }}
      />
      <Tab.Screen
        name="UserProjects"
        component={ProjectsScreen}
        options={{ title: 'Projects', tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} /> }}
      />
      <Tab.Screen
        name="SubmitLeadPicker"
        component={SubmitLeadScreen}
        options={{
          title: 'Submit',
          tabBarIcon: () => (
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: COLORS.yellow,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -12,
                borderWidth: 2,
                borderColor: COLORS.navy,
              }}
            >
              <Plus color={COLORS.navy} size={22} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="MyLeads"
        component={MyLeadsScreen}
        options={{ title: 'Leads', tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} /> }}
      />
      <Tab.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{ title: 'Profile', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tab.Navigator>
  );
}
