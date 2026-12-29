import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import UserTabNavigator from './UserTabNavigator';
import SubmitLeadScreen from '../modules/user/leads/SubmitLeadScreen';
import LeadDetailScreen from '../modules/user/leads/LeadDetailScreen';
import ProjectDetailScreen from '../modules/user/projects/ProjectDetailScreen';
import WalletScreen from '../modules/user/wallet/WalletScreen';
import BankDetailsScreen from '../modules/user/bank-details/BankDetailsScreen';
import NotificationsScreen from '../modules/user/notifications/NotificationsScreen';
import SupportScreen from '../modules/user/support/SupportScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { USER_COLORS } from '../theme/userTokens';

const Stack = createNativeStackNavigator();

export default function UserNavigator() {
  return (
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
      <Stack.Screen name="SubmitLead" component={SubmitLeadScreen} options={{ title: 'Submit Referral' }} />
      <Stack.Screen name="LeadDetail" component={LeadDetailScreen} options={{ title: 'Referral Details' }} />
      <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={{ title: 'Project Details' }} />
      <Stack.Screen name="UserWallet" component={WalletScreen} options={{ title: 'Wallet & Withdrawals' }} />
      <Stack.Screen name="BankDetails" component={BankDetailsScreen} options={{ title: 'Bank & UPI Details' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <Stack.Screen name="Support" component={SupportScreen} options={{ title: 'Support & Help' }} />
    </Stack.Navigator>
  );
}
