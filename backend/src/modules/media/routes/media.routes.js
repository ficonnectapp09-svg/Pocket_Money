import { Router } from 'express';
import multer from 'multer';
import { MediaAsset } from '../model/MediaAsset.model.js';
import { ApiError } from '../../../utils/ApiError.js';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const imageMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return cb(ApiError.badRequest('Unsupported image type. Allowed: JPEG, PNG, WEBP'));
    }
    return cb(null, true);
  },
});

export async function persistImageAsset(file, userId, req) {
  if (!file) throw ApiError.badRequest('Image file is required');
  const asset = await MediaAsset.create({
    filename: file.originalname || 'image',
    mimetype: file.mimetype,
    size: file.size,
    data: file.buffer,
    createdBy: userId || null,
  });
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = forwardedProto ? String(forwardedProto).split(',')[0].trim() : req.protocol;
  const host = req.get('host');
  const relativePath = `/api/v1/media/${asset._id}`;
  return {
    id: asset._id.toString(),
    filename: asset.filename,
    mimetype: asset.mimetype,
    size: asset.size,
    path: relativePath,
    url: `${proto}://${host}${relativePath}`,
  };
}

const mediaRoutes = Router();

mediaRoutes.get('/:id', async (req, res, next) => {
  try {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) {
      throw ApiError.notFound('Media asset not found');
    }
    res.setHeader('Content-Type', asset.mimetype);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    return res.send(asset.data);
  } catch (error) {
    return next(error);
  }
});

export default mediaRoutes;
