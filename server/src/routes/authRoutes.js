import { Router } from 'express';
import {
  changePassword, forgotPassword, login, logout, me, register, resetPassword, updateProfile,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import {
  validateForgotPassword, validateLogin, validatePasswordChange,
  validateProfileUpdate, validateRegister, validateResetPassword,
} from '../middleware/validate.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);
router.get('/me', protect, me);
router.patch('/profile', protect, validateProfileUpdate, updateProfile);
router.post('/change-password', protect, validatePasswordChange, changePassword);

export default router;