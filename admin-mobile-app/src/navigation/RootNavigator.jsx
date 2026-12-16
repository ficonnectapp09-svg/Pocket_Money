import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import AdminDrawerNavigator from './AdminDrawerNavigator';
import { useRealtimeSync } from '../hooks/useRealtimeSync';
import { COLORS } from '../theme/tokens';

export default function RootNavigator() {
  const { isAuthenticated, initializing } = useAuth();
  useRealtimeSync(isAuthenticated);

  if (initializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bg }}>
        <ActivityIndicator size="large" color={COLORS.navy} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AdminDrawerNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
