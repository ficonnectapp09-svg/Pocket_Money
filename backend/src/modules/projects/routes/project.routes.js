import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/project.controller.js';
import { getProjectReward } from '../../rewards/controller/reward.controller.js';
import { imageMemoryUpload } from '../../media/routes/media.routes.js';
import {
  createProjectSchema,
  projectStatusSchema,
  updateProjectSchema,
} from '../validation/project.validation.js';

export const publicProjectRoutes = Router();
publicProjectRoutes.get('/', controller.listPublic);
publicProjectRoutes.get('/:id', controller.getById);
publicProjectRoutes.get('/:id/reward', getProjectReward);

export const adminProjectRoutes = Router();
adminProjectRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminProjectRoutes.get('/', controller.listAdmin);
adminProjectRoutes.post('/upload-logo', imageMemoryUpload.single('logo'), controller.uploadLogo);
adminProjectRoutes.get('/:id', controller.getById);
adminProjectRoutes.post('/', validateRequest(createProjectSchema), controller.create);
adminProjectRoutes.put('/:id', validateRequest(updateProjectSchema), controller.update);
adminProjectRoutes.patch('/:id/status', validateRequest(projectStatusSchema), controller.updateStatus);
