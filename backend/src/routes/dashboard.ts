import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const dashboardController = new DashboardController();

router.use(authenticateToken);

router.get('/my-support', (req, res, next) => {
  dashboardController.getMySupport(req, res).catch(next);
});

export default router;
