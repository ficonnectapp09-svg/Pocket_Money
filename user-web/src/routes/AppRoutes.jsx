import { Navigate, Route, Routes } from 'react-router-dom';
import UserLayout, { ProtectedLayout } from '../components/layout/UserLayout';
import LoginPage from '../modules/auth/LoginPage';
import RegisterPage from '../modules/auth/RegisterPage';
import DashboardPage from '../modules/dashboard/DashboardPage';
import ProjectsPage from '../modules/projects/ProjectsPage';
import ProjectDetailPage from '../modules/projects/ProjectDetailPage';
import SubmitLeadPage from '../modules/leads/SubmitLeadPage';
import MyLeadsPage from '../modules/leads/MyLeadsPage';
import LeadDetailPage from '../modules/leads/LeadDetailPage';
import WalletPage from '../modules/wallet/WalletPage';
import WithdrawalsPage from '../modules/withdrawals/WithdrawalsPage';
import BankDetailsPage from '../modules/bank-details/BankDetailsPage';
import NotificationsPage from '../modules/notifications/NotificationsPage';
import SupportPage from '../modules/support/SupportPage';
import ProfilePage from '../modules/profile/ProfilePage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Public-First Routes */}
      <Route path="/" element={<UserLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:id" element={<ProjectDetailPage />} />

        {/* Protected User Routes */}
        <Route
          path="leads/submit"
          element={
            <ProtectedLayout>
              <SubmitLeadPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="leads/submit/:projectId"
          element={
            <ProtectedLayout>
              <SubmitLeadPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="my-leads"
          element={
            <ProtectedLayout>
              <MyLeadsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="my-leads/:id"
          element={
            <ProtectedLayout>
              <LeadDetailPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="wallet"
          element={
            <ProtectedLayout>
              <WalletPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="withdrawals"
          element={
            <ProtectedLayout>
              <WithdrawalsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="bank-details"
          element={
            <ProtectedLayout>
              <BankDetailsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="notifications"
          element={
            <ProtectedLayout>
              <NotificationsPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="support"
          element={
            <ProtectedLayout>
              <SupportPage />
            </ProtectedLayout>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedLayout>
              <ProfilePage />
            </ProtectedLayout>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
