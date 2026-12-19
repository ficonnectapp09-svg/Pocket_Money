import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ManagerTabNavigator from './ManagerTabNavigator';
import LeadDetailVerifyScreen from '../modules/manager/leads/screens/LeadDetailVerifyScreen';
import NotificationsScreen from '../modules/user/notifications/NotificationsScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { COLORS } from '../theme/tokens';

const Stack = createNativeStackNavigator();

export default function ManagerNavigator() {
  return (
    <Stack.Navigator
      screenOptions={({ navigation }) => ({
        headerTintColor: COLORS.navy,
        headerStyle: { backgroundColor: COLORS.white },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
        headerLeft: ({ canGoBack }) =>
          canGoBack ? <HeaderBackButton onPress={() => navigation.goBack()} /> : null,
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
        options={{ title: 'Verify Lead' }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: 'Notifications' }}
      />
    </Stack.Navigator>
  );
}
