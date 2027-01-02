import { Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedLayout from '../components/layout/ProtectedLayout';
import LoginPage from '../modules/auth/LoginPage';
import DashboardPage from '../modules/dashboard/DashboardPage';
import ProjectsPage from '../modules/projects/ProjectsPage';
import BannersPage from '../modules/banners/BannersPage';
import RewardsPage from '../modules/rewards/RewardsPage';
import ManagerPage from '../modules/manager/ManagerPage';
import UsersPage from '../modules/users/UsersPage';
import TeamsPage from '../modules/teams/TeamsPage';
import LeadsPage from '../modules/leads/LeadsPage';
import WalletOverviewPage from '../modules/wallet/WalletOverviewPage';
import PartnersPage from '../modules/partners/PartnersPage';
import WithdrawalsPage from '../modules/withdrawals/WithdrawalsPage';
import ReportsPage from '../modules/reports/ReportsPage';
import NotificationsPage from '../modules/notifications/NotificationsPage';
import SupportPage from '../modules/support/SupportPage';
import AuditLogsPage from '../modules/audit-logs/AuditLogsPage';
import SettingsPage from '../modules/settings/SettingsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedLayout>
            <AdminLayout />
          </ProtectedLayout>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="banners" element={<BannersPage />} />
        <Route path="rewards" element={<RewardsPage />} />
        <Route path="manager" element={<ManagerPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="wallet" element={<WalletOverviewPage />} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="withdrawals" element={<WithdrawalsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="support" element={<SupportPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
