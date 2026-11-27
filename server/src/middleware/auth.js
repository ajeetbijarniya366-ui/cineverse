import User from '../models/User.js';
import { verifyToken } from '../utils/token.js';
import { failure } from '../utils/response.js';

const readToken = (req) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.split(' ')[1];
  return req.cookies?.token;
};

export const protect = async (req, res, next) => {
  try {
    const token = readToken(req);
    if (!token) return failure(res, 401, 'You must be signed in to access this resource.');

    const decoded = verifyToken(token);
    if (decoded.purpose) return failure(res, 401, 'Invalid access token.');

    const user = await User.findById(decoded.id).select('-password -resetToken');
    if (!user || !user.isActive) return failure(res, 401, 'Account not found or disabled.');

    req.user = user;
    next();
  } catch (error) {
    return failure(res, 401, 'Invalid or expired session. Please sign in again.');
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return failure(res, 403, 'You do not have permission to perform this action.');
  }
  next();
};

export const optionalAuth = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) return next();
  try {
    const decoded = verifyToken(token);
    if (!decoded.purpose) req.user = await User.findById(decoded.id).select('-password -resetToken');
  } catch {
    // Anonymous visitors are allowed on public routes.
  }
  next();
};