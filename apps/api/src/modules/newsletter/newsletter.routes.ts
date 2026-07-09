// newsletter routes — endpoint definitions only; logic lives in newsletter.service.ts
import { Router } from 'express';
import { validate } from '../../middlewares/validate.middleware';
import { publicLimiter } from '../../middlewares/rateLimiter.middleware';
import { subscribeSchema } from './newsletter.validation';
import { subscribe } from './newsletter.controller';

const router = Router();

router.post('/subscribe', publicLimiter, validate(subscribeSchema), subscribe);

export default router;
