import express from 'express';
import { login, resetPassword, logout } from '../controllers/authController.ts';

const router = express.Router();

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset user password (simple version)
 * @access  Public (In a real app, this would be protected or use a token)
 */
router.post('/reset-password', resetPassword);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Public
 */
router.post('/logout', logout);

export default router;
