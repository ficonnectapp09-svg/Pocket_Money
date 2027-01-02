import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/team.controller.js';
import { distributeRewardSchema, upsertRewardConfigSchema } from '../validation/team.validation.js';

export const userTeamRoutes = Router();
userTeamRoutes.use(authenticate, authorize(ROLES.USER));
userTeamRoutes.get('/my-team', controller.getMyTeam);
userTeamRoutes.get('/hierarchy', controller.getHierarchy);
userTeamRoutes.get('/branch/:nodeId', controller.getBranch);
userTeamRoutes.get('/members/:memberId', controller.getMemberDetail);
userTeamRoutes.post('/reward-config', validateRequest(upsertRewardConfigSchema), controller.saveRewardConfig);
userTeamRoutes.post('/distribute', validateRequest(distributeRewardSchema), controller.distribute);

export const adminTeamRoutes = Router();
adminTeamRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminTeamRoutes.get('/', controller.listAdminTeams);
adminTeamRoutes.get('/branch/:nodeId', controller.getBranch);
adminTeamRoutes.get('/members/:memberId', controller.getMemberDetail);
