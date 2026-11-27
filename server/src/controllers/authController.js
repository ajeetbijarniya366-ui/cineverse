import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import User from '../models/User.js';
import UserActivity from '../models/UserActivity.js';
import { asyncHandler, failure, success, ApiError } from '../utils/response.js';
import { signResetToken, signToken, verifyToken } from '../utils/token.js';

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const logActivity = (req, user, type, metadata = {}) =>
  UserActivity.create({
    user: user._id,
    type,
    metadata,
    ip: req.ip,
    userAgent: req.headers['user-agent'] || '',
  });

const hashResetToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const sendResetEmail = async (email, token) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, CLIENT_URL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return false;

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT || 587) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: MAIL_FROM || 'no-reply@cineverse.local',
    to: email,
    subject: 'Reset your CINEVERSE password',
    html: `<p>Use this link to reset your password. It expires in 15 minutes.</p>
      <p><a href="${CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}">Reset password</a></p>`,
  });
  return true;
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.exists({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An account with this email already exists.');

  const user = await User.create({ name, email, password });
  await logActivity(req, user, 'register');
  const token = signToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());
  return success(res, 201, 'Account created successfully.', { token, user: user.publicProfile() });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return failure(res, 401, 'Incorrect email or password.');
  }
  if (user.isActive !== 'active') return failure(res, 403, 'This account has been suspended.');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });
  await logActivity(req, user, 'login');
  const token = signToken(user._id, user.role);
  res.cookie('token', token, cookieOptions());
  return success(res, 200, 'Welcome back.', { token, user: user.publicProfile() });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) await logActivity(req, req.user, 'logout');
  res.clearCookie('token', cookieOptions());
  return success(res, 200, 'Signed out successfully.');
});

export const me = asyncHandler(async (req, res) =>
  success(res, 200, 'Profile loaded.', { user: req.user.publicProfile() }),
);

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() });
  if (!user) return success(res, 200, 'If this email exists, a reset link has been sent.');

  const token = signResetToken(user._id);
  user.resetToken = hashResetToken(token);
  user.resetExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const emailed = await sendResetEmail(user.email, token);
  return success(res, 200, 'If this email exists, a reset link has been sent.', {
    ...(process.env.NODE_ENV !== 'production' ? { devToken: token } : {}),
    emailed,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  let decoded;
  try {
    decoded = verifyToken(req.body.token);
  } catch {
    return failure(res, 400, 'This reset link is invalid or has expired.');
  }
  if (decoded.purpose !== 'password-reset') return failure(res, 400, 'Invalid reset token.');

  const user = await User.findOne({
    _id: decoded.id,
    resetToken: hashResetToken(req.body.token),
    resetExpires: { $gt: Date.now() },
  }).select('+resetToken +resetExpires');

  if (!user) return failure(res, 400, 'This reset link is invalid or has expired.');

  user.password = req.body.password;
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
  return success(res, 200, 'Password reset successfully. You can now sign in.');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, avatar } = req.body;
  if (email && email.toLowerCase() !== req.user.email) {
    const exists = await User.exists({ email: email.toLowerCase() });
    if (exists) throw new ApiError(409, 'This email is already in use.');
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { ...(name && { name }), ...(email && { email: email.toLowerCase() }), ...(avatar !== undefined && { avatar }) } },
    { new: true, runValidators: true },
  );
  await logActivity(req, user, 'profile_update');
  return success(res, 200, 'Profile updated.', { user: user.publicProfile() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    return failure(res, 400, 'Current password is incorrect.');
  }
  user.password = req.body.newPassword;
  await user.save();
  return success(res, 200, 'Password changed successfully.');
});