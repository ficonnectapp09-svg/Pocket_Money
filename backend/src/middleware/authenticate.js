import { verifyAccessToken } from '../config/jwt.js';
import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';
import { Admin } from '../modules/admins/model/Admin.model.js';
import { Manager } from '../modules/manager/model/Manager.model.js';
import { User } from '../modules/users/model/User.model.js';

const MODEL_BY_ROLE = {
  [ROLES.SUPER_ADMIN]: Admin,
  [ROLES.MANAGER]: Manager,
  [ROLES.USER]: User,
};

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Authentication token is required');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw ApiError.unauthorized('Authentication token is required');
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired access token');
    }

    const Model = MODEL_BY_ROLE[decoded.role];
    if (!Model) {
      throw ApiError.unauthorized('Invalid account role');
    }

    const account = await Model.findById(decoded.sub).select('-passwordHash -refreshTokens');
    if (!account) {
      throw ApiError.unauthorized('Authenticated account no longer exists');
    }

    if (account.status && account.status !== 'ACTIVE') {
      throw ApiError.forbidden(`Account is ${account.status.toLowerCase()}. Access denied.`);
    }

    req.user = {
      id: account._id.toString(),
      role: decoded.role,
      email: account.email,
      fullName: account.fullName,
      status: account.status || 'ACTIVE',
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
