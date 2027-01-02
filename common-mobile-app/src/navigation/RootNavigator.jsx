import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useRealtimeSync } from '../hooks/useRealtimeSync';
import ManagerNavigator from './ManagerNavigator';
import UserNavigator from './UserNavigator';
import { USER_COLORS } from '../theme/userTokens';

export default function RootNavigator() {
  const { isAuthenticated, role, initializing } = useAuth();
  useRealtimeSync(isAuthenticated);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: USER_COLORS.bg }}>
        <ActivityIndicator size="large" color={USER_COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated && role === 'MANAGER' ? <ManagerNavigator /> : <UserNavigator />}
    </NavigationContainer>
  );
}
