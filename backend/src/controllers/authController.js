import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { AUTH_COOKIE_NAME, getJwtSecret } from '../middleware/authMiddleware.js';
import { loginSchema, registerSchema } from '../validators/authValidator.js';

const BCRYPT_SALT_ROUNDS = 12;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const getCookieOptions = () => {
  const isSecure =
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: isSecure ? 'none' : 'lax',
    path: '/',
  };
};

const signAuthToken = (userId) =>
  jwt.sign({ sub: userId }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const setAuthCookie = (res, token) => {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  });
};

const formatSafeUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 * Registers a new user, hashes password with bcrypt, and sets an HTTP-only JWT cookie.
 */
export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = registerSchema.parse(req.body);

    const existingUser = await prisma.auth.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
        errors: [
          { field: 'email', message: 'An account with this email already exists' },
        ],
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const user = await prisma.auth.create({
      data: {
        fullName,
        email,
        passwordHash,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true,
      },
    });

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: { user: formatSafeUser(user) },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Verifies email/password credentials and sets an HTTP-only JWT cookie.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.auth.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: { user: formatSafeUser(user) },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clears the HTTP-only JWT cookie.
 */
export const logout = (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user attached by authMiddleware.
 */
export const getMe = (req, res) =>
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
