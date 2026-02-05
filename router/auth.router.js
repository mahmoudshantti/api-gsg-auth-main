import express from 'express';
import { register, login, logout, getUser } from '../controllers/auth.controller.js';
import { protectedRoute } from '../middleware/protectedRoute.js';
const router = express.Router();


router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

router.get('/me', protectedRoute, getUser);

export default router;