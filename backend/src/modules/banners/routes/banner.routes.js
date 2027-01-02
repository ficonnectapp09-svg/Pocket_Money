import fs from 'fs';
import path from 'path';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { uploadMiddleware } from '../../../middleware/uploadMiddleware.js';
import { ROLES } from '../../../constants/roles.js';
import * as controller from '../controller/banner.controller.js';
import {
  bannerStatusSchema,
  createBannerSchema,
  reorderBannersSchema,
  updateBannerSchema,
} from '../validation/banner.validation.js';

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export const publicBannerRoutes = Router();
publicBannerRoutes.get('/', controller.listPublic);

export const adminBannerRoutes = Router();
adminBannerRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminBannerRoutes.get('/', controller.listAdmin);
adminBannerRoutes.post('/upload', uploadMiddleware.single('image'), controller.uploadImage);
adminBannerRoutes.post('/', validateRequest(createBannerSchema), controller.create);
adminBannerRoutes.patch('/reorder', validateRequest(reorderBannersSchema), controller.reorder);
adminBannerRoutes.put('/:id', validateRequest(updateBannerSchema), controller.update);
adminBannerRoutes.patch('/:id/status', validateRequest(bannerStatusSchema), controller.updateStatus);
adminBannerRoutes.delete('/:id', controller.remove);
