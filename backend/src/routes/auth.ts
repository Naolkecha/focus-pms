import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validate, loginSchema } from '../utils/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const authController = new AuthController();

router.post('/login', validate(loginSchema), (req, res, next) => {
  authController.login(req, res).catch(next);
});

router.post('/refresh', (req, res, next) => {
  authController.refreshToken(req, res).catch(next);
});

router.get('/profile', authenticateToken, (req, res, next) => {
  authController.getProfile(req, res).catch(next);
});

export default router;
