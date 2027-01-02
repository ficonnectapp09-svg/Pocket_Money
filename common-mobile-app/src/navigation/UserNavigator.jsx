import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import UserTabNavigator from './UserTabNavigator';
import SubmitLeadScreen from '../modules/user/leads/SubmitLeadScreen';
import LeadDetailScreen from '../modules/user/leads/LeadDetailScreen';
import ProjectDetailScreen from '../modules/user/projects/ProjectDetailScreen';
import WalletScreen from '../modules/user/wallet/WalletScreen';
import BankDetailsScreen from '../modules/user/bank-details/BankDetailsScreen';
import NotificationsScreen from '../modules/user/notifications/NotificationsScreen';
import SupportScreen from '../modules/user/support/SupportScreen';
import UserProfileScreen from '../modules/user/profile/UserProfileScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { USER_COLORS } from '../theme/userTokens';

const Stack = createNativeStackNavigator();

function PostLoginRedirector() {
  const navigation = useNavigation();
  const { isAuthenticated, role, pendingIntent, clearPendingIntent } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || role !== 'USER') return;
    if (pendingIntent?.action === 'REFER' && pendingIntent?.projectId) {
      const { projectId, projectName } = pendingIntent;
      clearPendingIntent();
      navigation.reset({
        index: 1,
        routes: [
          { name: 'UserTabs', params: { screen: 'UserProjects' } },
          { name: 'SubmitLead', params: { projectId, projectName } },
        ],
      });
      return;
    }
    if (pendingIntent?.action === 'ADD_LEAD') {
      clearPendingIntent();
      navigation.reset({
        index: 1,
        routes: [
          { name: 'UserTabs', params: { screen: 'UserProjects' } },
          { name: 'SubmitLead' },
        ],
      });
    }
  }, [isAuthenticated, role, pendingIntent, clearPendingIntent, navigation]);

  return null;
}

export default function UserNavigator() {
  return (
    <>
      <PostLoginRedirector />
      <Stack.Navigator
        screenOptions={({ navigation }) => ({
          headerTintColor: USER_COLORS.primary,
          headerStyle: { backgroundColor: USER_COLORS.surface },
          headerTitleAlign: 'center',
          headerTitleStyle: { fontSize: 17, fontWeight: '800', color: USER_COLORS.primary },
          headerLeft: ({ canGoBack }) =>
            canGoBack ? (
              <HeaderBackButton color={USER_COLORS.primary} onPress={() => navigation.goBack()} />
            ) : null,
        })}
      >
        <Stack.Screen name="UserTabs" component={UserTabNavigator} options={{ headerShown: false }} />
        <Stack.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
        <Stack.Screen name="SubmitLead" component={SubmitLeadScreen} options={{ title: 'Submit a Referral' }} />
        <Stack.Screen name="LeadDetail" component={LeadDetailScreen} options={{ title: 'Referral Details' }} />
        <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={{ title: 'Project Details' }} />
        <Stack.Screen name="UserWallet" component={WalletScreen} options={{ title: 'My Wallet' }} />
        <Stack.Screen name="BankDetails" component={BankDetailsScreen} options={{ title: 'Bank / UPI Details' }} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
        <Stack.Screen name="Support" component={SupportScreen} options={{ title: 'Support & Help' }} />
        <Stack.Screen name="UserProfile" component={UserProfileScreen} options={{ title: 'My Profile' }} />
      </Stack.Navigator>
    </>
  );
}
