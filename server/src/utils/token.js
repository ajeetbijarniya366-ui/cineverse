import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET || 'dev-only-change-me';

export const signToken = (id, role = 'user', expiresIn = process.env.JWT_EXPIRE || '7d') =>
  jwt.sign({ id, role }, secret(), { expiresIn });

export const signResetToken = (id) =>
  jwt.sign({ id, purpose: 'password-reset' }, secret(), {
    expiresIn: process.env.JWT_RESET_EXPIRE || '15m',
  });

export const verifyToken = (token) => jwt.verify(token, secret());