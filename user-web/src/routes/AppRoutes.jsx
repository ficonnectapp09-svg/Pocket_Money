import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import UserLayout, { ProtectedLayout } from '../components/layout/UserLayout';
import DashboardPage from '../modules/dashboard/DashboardPage';
import ProjectsPage from '../modules/projects/ProjectsPage';
import ProjectDetailPage from '../modules/projects/ProjectDetailPage';

const LoginPage = lazy(() => import('../modules/auth/LoginPage'));
const RegisterPage = lazy(() => import('../modules/auth/RegisterPage'));
const SubmitLeadPage = lazy(() => import('../modules/leads/SubmitLeadPage'));
const MyLeadsPage = lazy(() => import('../modules/leads/MyLeadsPage'));
const LeadDetailPage = lazy(() => import('../modules/leads/LeadDetailPage'));
const MyTeamsPage = lazy(() => import('../modules/teams/MyTeamsPage'));
const WalletPage = lazy(() => import('../modules/wallet/WalletPage'));
const WithdrawalsPage = lazy(() => import('../modules/withdrawals/WithdrawalsPage'));
const BankDetailsPage = lazy(() => import('../modules/bank-details/BankDetailsPage'));
const NotificationsPage = lazy(() => import('../modules/notifications/NotificationsPage'));
const SupportPage = lazy(() => import('../modules/support/SupportPage'));
const ProfilePage = lazy(() => import('../modules/profile/ProfilePage'));

function RouteLoader() {
  return <div className="py-16 text-center text-sm font-semibold text-[#111827]">Loading...</div>;
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Public-First Routes */}
        <Route path="/" element={<UserLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />

          {/* Protected User Routes */}
          <Route path="leads/submit" element={<ProtectedLayout><SubmitLeadPage /></ProtectedLayout>} />
          <Route path="leads/submit/:projectId" element={<ProtectedLayout><SubmitLeadPage /></ProtectedLayout>} />
          <Route path="my-leads" element={<ProtectedLayout><MyLeadsPage /></ProtectedLayout>} />
          <Route path="my-leads/:id" element={<ProtectedLayout><LeadDetailPage /></ProtectedLayout>} />
          <Route path="my-teams" element={<ProtectedLayout><MyTeamsPage /></ProtectedLayout>} />
          <Route path="wallet" element={<ProtectedLayout><WalletPage /></ProtectedLayout>} />
          <Route path="withdrawals" element={<ProtectedLayout><WithdrawalsPage /></ProtectedLayout>} />
          <Route path="bank-details" element={<ProtectedLayout><BankDetailsPage /></ProtectedLayout>} />
          <Route path="notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
          <Route path="support" element={<ProtectedLayout><SupportPage /></ProtectedLayout>} />
          <Route path="profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
