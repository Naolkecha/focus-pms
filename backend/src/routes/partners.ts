import { Router } from 'express';
import { PartnerController } from '../controllers/PartnerController';
import { validate, partnerSchema } from '../utils/validation';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const partnerController = new PartnerController();

router.use(authenticateToken);

router.get('/', (req, res, next) => {
  partnerController.getAll(req, res).catch(next);
});

router.get('/stats', (req, res, next) => {
  partnerController.getStats(req, res).catch(next);
});

router.get('/:id', (req, res, next) => {
  partnerController.getById(req, res).catch(next);
});

router.post('/', validate(partnerSchema), (req, res, next) => {
  partnerController.create(req, res).catch(next);
});

router.put('/:id', validate(partnerSchema), (req, res, next) => {
  partnerController.update(req, res).catch(next);
});

router.delete('/:id', (req, res, next) => {
  partnerController.delete(req, res).catch(next);
});

export default router;
