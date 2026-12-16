import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useRealtimeSync } from '../hooks/useRealtimeSync';
import AuthNavigator from './AuthNavigator';
import ManagerNavigator from './ManagerNavigator';
import UserNavigator from './UserNavigator';

export default function RootNavigator() {
  const { isAuthenticated, role, initializing } = useAuth();
  useRealtimeSync(isAuthenticated);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#059669" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthNavigator />
      ) : role === 'MANAGER' ? (
        <ManagerNavigator />
      ) : (
        <UserNavigator />
      )}
    </NavigationContainer>
  );
}
