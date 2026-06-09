import express from 'express';
import { registerUser, loginUser, updateStyleProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.put('/style-profile', protect, updateStyleProfile);

export default router;
