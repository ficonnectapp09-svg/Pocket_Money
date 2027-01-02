import React, { useRef } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Briefcase, Home, Plus, User, Users } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import UserDashboardScreen from '../modules/user/dashboard/UserDashboardScreen';
import ProjectsScreen from '../modules/user/projects/ProjectsScreen';
import MyLeadsScreen from '../modules/user/leads/MyLeadsScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import { USER_COLORS } from '../theme/userTokens';

const Tab = createBottomTabNavigator();

function EmptyPlaceholder() {
  return null;
}

function NavTabIcon({ focused, children }) {
  return (
    <View
      style={{
        paddingHorizontal: 11,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: focused ? USER_COLORS.accentSoft : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

export default function UserTabNavigator({ navigation }) {
  const insets = useSafeAreaInsets();
  const { isAuthenticated, setPendingIntent } = useAuth();
  const lastTapRef = useRef(0);

  const handleProtectedTabPress = (e) => {
    if (isAuthenticated) return;
    e.preventDefault();
    navigation.navigate('Auth');
  };

  const handleAddLeadPress = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 600) return;
    lastTapRef.current = now;

    if (!isAuthenticated) {
      setPendingIntent({ action: 'ADD_LEAD' });
      navigation.navigate('Auth');
      return;
    }
    navigation.navigate('SubmitLead');
  };

  return (
    <Tab.Navigator
      initialRouteName={isAuthenticated ? 'UserProjects' : 'UserDashboard'}
      screenOptions={{
        tabBarActiveTintColor: USER_COLORS.primary,
        tabBarInactiveTintColor: USER_COLORS.textSecondary,
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '700', marginBottom: 4 },
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: Math.max(insets.bottom, 10),
          height: 68,
          borderRadius: 34,
          backgroundColor: USER_COLORS.surface,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: USER_COLORS.borderMuted,
          paddingTop: 6,
          paddingBottom: 6,
          paddingHorizontal: 6,
          elevation: 8,
          shadowColor: '#071B45',
          shadowOpacity: 0.14,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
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
              <Home color={focused ? USER_COLORS.primaryDark : color} size={size} />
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
              <Briefcase color={focused ? USER_COLORS.primaryDark : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="AddLeadTab"
        component={EmptyPlaceholder}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            handleAddLeadPress();
          },
        }}
        options={{
          title: 'Add Lead',
          tabBarLabel: () => null,
          tabBarButton: (props) => (
            <TouchableOpacity
              {...props}
              onPress={handleAddLeadPress}
              activeOpacity={0.85}
              style={styles.fabWrap}
              accessibilityLabel="Add Lead"
            >
              <View style={styles.fab}>
                <Plus size={32} color={USER_COLORS.primary} strokeWidth={2.8} />
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen
        name="MyLeads"
        component={MyLeadsScreen}
        listeners={{
          tabPress: handleProtectedTabPress,
        }}
        options={{
          title: 'My Leads',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <Users color={focused ? USER_COLORS.primaryDark : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
      <Tab.Screen
        name="UserProfile"
        component={UserProfileScreen}
        listeners={{
          tabPress: handleProtectedTabPress,
        }}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <NavTabIcon focused={focused}>
              <User color={focused ? USER_COLORS.primaryDark : color} size={size} />
            </NavTabIcon>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  fabWrap: {
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 72,
  },
  fab: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: USER_COLORS.accent,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
    shadowColor: '#071B45',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
