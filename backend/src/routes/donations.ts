import { Router } from 'express';
import { DonationController } from '../controllers/DonationController';
import { validate, donationSchema } from '../utils/validation';
import { authenticateToken } from '../middleware/auth';
import { uploadSingle } from '../middleware/upload';

const router = Router();
const donationController = new DonationController();

router.use(authenticateToken);

router.get('/', (req, res, next) => {
  donationController.getAll(req, res).catch(next);
});

router.get('/:id', (req, res, next) => {
  donationController.getById(req, res).catch(next);
});

router.post('/', uploadSingle('receipt'), validate(donationSchema), (req, res, next) => {
  donationController.create(req, res).catch(next);
});

router.put('/:id', uploadSingle('receipt'), validate(donationSchema), (req, res, next) => {
  donationController.update(req, res).catch(next);
});

router.delete('/:id', (req, res, next) => {
  donationController.delete(req, res).catch(next);
});

export default router;
