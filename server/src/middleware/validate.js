import validator from 'validator';
import { failure } from '../utils/response.js';

const emailValid = (value) => typeof value === 'string' && validator.isEmail(value);
const strongPassword = (value) => typeof value === 'string' && value.length >= 8 && value.length <= 128;

export const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || validator.trim(name).length < 2) {
    return failure(res, 400, 'Name must be at least 2 characters long.');
  }
  if (!emailValid(email)) return failure(res, 400, 'Please provide a valid email address.');
  if (!strongPassword(password)) return failure(res, 400, 'Password must be between 8 and 128 characters.');
  req.body.email = validator.normalizeEmail(email) || email.toLowerCase();
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!emailValid(email) || typeof password !== 'string' || !password) {
    return failure(res, 400, 'Valid email and password are required.');
  }
  req.body.email = validator.normalizeEmail(email) || email.toLowerCase();
  next();
};

export const validateForgotPassword = (req, res, next) => {
  if (!emailValid(req.body?.email)) return failure(res, 400, 'Please provide a valid email address.');
  req.body.email = validator.normalizeEmail(req.body.email) || req.body.email.toLowerCase();
  next();
};

export const validateResetPassword = (req, res, next) => {
  if (!req.body?.token) return failure(res, 400, 'A reset token is required.');
  if (!strongPassword(req.body.password)) return failure(res, 400, 'Password must be between 8 and 128 characters.');
  next();
};

export const validateProfileUpdate = (req, res, next) => {
  const { name, email, avatar } = req.body || {};
  if (name !== undefined && (typeof name !== 'string' || validator.trim(name).length < 2)) {
    return failure(res, 400, 'Name must be at least 2 characters long.');
  }
  if (email !== undefined && !emailValid(email)) return failure(res, 400, 'Please provide a valid email address.');
  if (avatar !== undefined && avatar && !validator.isURL(avatar)) return failure(res, 400, 'Avatar must be a valid URL.');
  if (email) req.body.email = validator.normalizeEmail(email) || email.toLowerCase();
  next();
};

export const validatePasswordChange = (req, res, next) => {
  if (!req.body?.currentPassword) return failure(res, 400, 'Current password is required.');
  if (!strongPassword(req.body.newPassword)) return failure(res, 400, 'New password must be between 8 and 128 characters.');
  next();
};