import { Router } from 'express';
import { searchEmailsHandler } from '../controllers/emailController';

const router = Router();
router.get('/search', searchEmailsHandler);
export default router;