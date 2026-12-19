import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import UserTabNavigator from './UserTabNavigator';
import SubmitLeadScreen from '../modules/user/leads/SubmitLeadScreen';
import LeadDetailScreen from '../modules/user/leads/LeadDetailScreen';
import ProjectDetailScreen from '../modules/user/projects/ProjectDetailScreen';
import WalletScreen from '../modules/user/wallet/WalletScreen';
import BankDetailsScreen from '../modules/user/bank-details/BankDetailsScreen';
import CategoriesScreen from '../modules/user/categories/CategoriesScreen';
import NotificationsScreen from '../modules/user/notifications/NotificationsScreen';
import SupportScreen from '../modules/user/support/SupportScreen';
import HeaderBackButton from '../components/common/HeaderBackButton';
import { COLORS } from '../theme/tokens';

const Stack = createNativeStackNavigator();

export default function UserNavigator() {
  return (
    <Stack.Navigator
      screenOptions={({ navigation }) => ({
        headerTintColor: COLORS.navy,
        headerStyle: { backgroundColor: COLORS.white },
        headerTitleAlign: 'center',
        headerTitleStyle: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
        headerLeft: ({ canGoBack }) =>
          canGoBack ? (
            <HeaderBackButton
              onPress={() => navigation.goBack()}
            />
          ) : null,
      })}
    >
      <Stack.Screen name="UserTabs" component={UserTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="SubmitLead" component={SubmitLeadScreen} options={{ title: 'Submit Customer Lead' }} />
      <Stack.Screen name="LeadDetail" component={LeadDetailScreen} options={{ title: 'Lead Details' }} />
      <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} options={{ title: 'Project Details' }} />
      <Stack.Screen name="UserWallet" component={WalletScreen} options={{ title: 'Wallet & Withdrawals' }} />
      <Stack.Screen name="BankDetails" component={BankDetailsScreen} options={{ title: 'Bank & UPI Details' }} />
      <Stack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Explore Categories' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <Stack.Screen name="Support" component={SupportScreen} options={{ title: 'Support & Help' }} />
    </Stack.Navigator>
  );
}
