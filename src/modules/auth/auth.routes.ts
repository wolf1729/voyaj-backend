import express from "express";
import * as authController from "./auth.controller.js";
import { protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);

/**
 * @desc    Get the currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
router.get('/me', protect, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export default router;
