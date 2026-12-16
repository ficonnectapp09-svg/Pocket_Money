import { Navigate, Route, Routes } from 'react-router-dom';
import ManagerLayout, { ProtectedLayout } from '../components/layout/ManagerLayout';
import LoginPage from '../modules/auth/LoginPage';
import DashboardPage from '../modules/dashboard/DashboardPage';
import LeadQueuePage from '../modules/leads/LeadQueuePage';
import LeadDetailPage from '../modules/leads/LeadDetailPage';
import ActivityPage from '../modules/activity/ActivityPage';
import BankVerificationPage from '../modules/bank-verification/BankVerificationPage';
import NotificationsPage from '../modules/notifications/NotificationsPage';
import ProfilePage from '../modules/profile/ProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedLayout>
            <ManagerLayout />
          </ProtectedLayout>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="leads" element={<LeadQueuePage />} />
        <Route path="leads/:id" element={<LeadDetailPage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="bank-verification" element={<BankVerificationPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
