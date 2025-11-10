import { Router } from 'express';
import { authController } from '../controllers/authController';
import { auth } from '../middlewares/auth';

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', auth, authController.me);
router.put('/change-password', auth, authController.changePassword);
router.post('/refresh-token', authController.refreshToken);

export default router;