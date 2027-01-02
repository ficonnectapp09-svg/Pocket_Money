import { Router } from 'express';
import authRoutes from '../modules/auth/routes/auth.routes.js';
import {
  publicCategoryRoutes,
  adminCategoryRoutes,
} from '../modules/categories/routes/category.routes.js';
import {
  publicSubcategoryRoutes,
  adminSubcategoryRoutes,
} from '../modules/subcategories/routes/subcategory.routes.js';
import {
  publicProjectRoutes,
  adminProjectRoutes,
} from '../modules/projects/routes/project.routes.js';
import {
  publicBannerRoutes,
  adminBannerRoutes,
} from '../modules/banners/routes/banner.routes.js';
import {
  userTeamRoutes,
  adminTeamRoutes,
} from '../modules/teams/routes/team.routes.js';
import mediaRoutes from '../modules/media/routes/media.routes.js';
import rewardAdminRoutes from '../modules/rewards/routes/reward.routes.js';
import partnerAdminRoutes from '../modules/partners/routes/partner.routes.js';
import managerAdminRoutes from '../modules/manager/routes/managerAdmin.routes.js';
import userAdminRoutes from '../modules/users/routes/userAdmin.routes.js';
import adminDashboardRoutes from '../modules/admins/routes/adminDashboard.routes.js';
import leadRoutes from '../modules/leads/routes/lead.routes.js';
import managerVerificationRoutes from '../modules/verification/routes/verification.routes.js';
import userSelfRoutes from '../modules/users/routes/userSelf.routes.js';
import walletRoutes from '../modules/wallet/routes/wallet.routes.js';
import walletAdminRoutes from '../modules/wallet/routes/walletAdmin.routes.js';
import {
  userWithdrawalRoutes,
  adminWithdrawalRoutes,
} from '../modules/withdrawals/routes/withdrawal.routes.js';
import reportAdminRoutes from '../modules/reports/routes/report.routes.js';
import notificationRoutes from '../modules/notifications/routes/notification.routes.js';
import {
  userSupportRoutes,
  adminSupportRoutes,
} from '../modules/support/routes/support.routes.js';
import {
  publicTermsRoutes,
  adminTermsRoutes,
} from '../modules/terms/routes/terms.routes.js';
import auditLogAdminRoutes from '../modules/audit-logs/routes/auditLog.routes.js';
import settingsAdminRoutes from '../modules/settings/routes/settings.routes.js';
import adminLeadRoutes from '../modules/leads/routes/adminLead.routes.js';

const router = Router();

// Public & Authenticated User routes
router.use('/auth', authRoutes);
router.use('/categories', publicCategoryRoutes);
router.use('/subcategories', publicSubcategoryRoutes);
router.use('/projects', publicProjectRoutes);
router.use('/banners', publicBannerRoutes);
router.use('/media', mediaRoutes);
router.use('/terms', publicTermsRoutes);
router.use('/leads', leadRoutes);
router.use('/teams', userTeamRoutes);
router.use('/users', userSelfRoutes);
router.use('/wallet', walletRoutes);
router.use('/wallet/withdrawals', userWithdrawalRoutes);
router.use('/notifications', notificationRoutes);
router.use('/support', userSupportRoutes);

// Single Common Manager routes
router.use('/manager', managerVerificationRoutes);

// Super Admin routes
router.use('/admin', adminDashboardRoutes);
router.use('/admin/categories', adminCategoryRoutes);
router.use('/admin/subcategories', adminSubcategoryRoutes);
router.use('/admin/projects', adminProjectRoutes);
router.use('/admin/banners', adminBannerRoutes);
router.use('/admin/rewards', rewardAdminRoutes);
router.use('/admin/partners', partnerAdminRoutes);
router.use('/admin/manager', managerAdminRoutes);
router.use('/admin/users', userAdminRoutes);
router.use('/admin/withdrawals', adminWithdrawalRoutes);
router.use('/admin/wallet', walletAdminRoutes);
router.use('/admin/reports', reportAdminRoutes);
router.use('/admin/support', adminSupportRoutes);
router.use('/admin/terms', adminTermsRoutes);
router.use('/admin/audit-logs', auditLogAdminRoutes);
router.use('/admin/settings', settingsAdminRoutes);
router.use('/admin/leads', adminLeadRoutes);
router.use('/admin/teams', adminTeamRoutes);

export default router;
