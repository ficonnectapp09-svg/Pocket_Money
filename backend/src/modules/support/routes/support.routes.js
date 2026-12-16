import Joi from 'joi';
import { Router } from 'express';
import { authenticate } from '../../../middleware/authenticate.js';
import { authorize } from '../../../middleware/authorize.js';
import { validateRequest } from '../../../middleware/validateRequest.js';
import { ROLES } from '../../../constants/roles.js';
import { ApiResponse } from '../../../utils/ApiResponse.js';
import { ApiError } from '../../../utils/ApiError.js';
import { SupportTicket } from '../model/SupportTicket.model.js';

const createTicketSchema = Joi.object({
  subject: Joi.string().trim().min(3).max(150).required(),
  category: Joi.string().trim().max(50).optional(),
  description: Joi.string().trim().min(5).max(2000).required(),
});

const updateTicketSchema = Joi.object({
  status: Joi.string().valid('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED').required(),
  adminReply: Joi.string().trim().max(2000).allow('').optional(),
});

export const userSupportRoutes = Router();
userSupportRoutes.use(authenticate, authorize(ROLES.USER));
userSupportRoutes.post('/', validateRequest(createTicketSchema), async (req, res, next) => {
  try {
    const ticket = await SupportTicket.create({ ...req.body, userId: req.user.id });
    return ApiResponse.created(res, ticket, 'Support ticket submitted');
  } catch (error) {
    return next(error);
  }
});
userSupportRoutes.get('/my-tickets', async (req, res, next) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return ApiResponse.ok(res, tickets);
  } catch (error) {
    return next(error);
  }
});

export const adminSupportRoutes = Router();
adminSupportRoutes.use(authenticate, authorize(ROLES.SUPER_ADMIN));
adminSupportRoutes.get('/', async (_req, res, next) => {
  try {
    const tickets = await SupportTicket.find()
      .populate('userId', 'userId fullName mobile email')
      .sort({ createdAt: -1 });
    return ApiResponse.ok(res, tickets);
  } catch (error) {
    return next(error);
  }
});
adminSupportRoutes.patch('/:id', validateRequest(updateTicketSchema), async (req, res, next) => {
  try {
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { ...req.body, resolvedBy: req.user.id },
      { new: true }
    );
    if (!ticket) throw ApiError.notFound('Support ticket not found');
    return ApiResponse.ok(res, ticket, 'Support ticket updated');
  } catch (error) {
    return next(error);
  }
});
