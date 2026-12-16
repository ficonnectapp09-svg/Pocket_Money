import { Navigate, Route, Routes } from 'react-router-dom';
import UserLayout, { ProtectedLayout } from '../components/layout/UserLayout';
import LoginPage from '../modules/auth/LoginPage';
import RegisterPage from '../modules/auth/RegisterPage';
import DashboardPage from '../modules/dashboard/DashboardPage';
import CategoriesPage from '../modules/categories/CategoriesPage';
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
      <Route
        path="/"
        element={
          <ProtectedLayout>
            <UserLayout />
          </ProtectedLayout>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:id" element={<ProjectDetailPage />} />
        <Route path="leads/submit" element={<SubmitLeadPage />} />
        <Route path="leads/submit/:projectId" element={<SubmitLeadPage />} />
        <Route path="my-leads" element={<MyLeadsPage />} />
        <Route path="my-leads/:id" element={<LeadDetailPage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="withdrawals" element={<WithdrawalsPage />} />
        <Route path="bank-details" element={<BankDetailsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
