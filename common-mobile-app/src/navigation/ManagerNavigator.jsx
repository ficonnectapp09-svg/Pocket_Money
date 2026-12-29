import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ManagerTabNavigator from './ManagerTabNavigator';
import LeadDetailVerifyScreen from '../modules/manager/leads/screens/LeadDetailVerifyScreen';
import NotificationsScreen from '../modules/user/notifications/NotificationsScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { MGR_COLORS } from '../theme/managerTokens';

const Stack = createNativeStackNavigator();

export default function ManagerNavigator() {
  return (
    <Stack.Navigator
      screenOptions={({ navigation }) => ({
        headerTintColor: MGR_COLORS.primary,
        headerStyle: { backgroundColor: MGR_COLORS.surface },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: MGR_COLORS.primary },
        headerLeft: ({ canGoBack }) =>
          canGoBack ? <HeaderBackButton color={MGR_COLORS.primary} onPress={() => navigation.goBack()} /> : null,
      })}
    >
      <Stack.Screen
        name="ManagerTabs"
        component={ManagerTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="LeadDetailVerify"
        component={LeadDetailVerifyScreen}
        options={{ title: 'Lead Verification' }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: 'Operations Alerts' }}
      />
    </Stack.Navigator>
  );
}
