import express from 'express';
import { downloadDeclaration } from '../controllers/declarationController.ts';
import { authenticateUser } from '../middlewares/auth.ts';

const router = express.Router();

router.get('/:id/declaration', authenticateUser, downloadDeclaration);

export default router;
