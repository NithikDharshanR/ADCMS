import express from 'express';
import { createRequest, getRequestById, reapplyRequest, getMyRequests, downloadDeclaration, getAllRequests } from '../controllers/requestController.ts';
import { authenticateUser, authorizeRoles } from '../middlewares/auth.ts';

const router = express.Router();

router.post('/create', authenticateUser, authorizeRoles('STUDENT'), createRequest);
router.get('/my-requests', authenticateUser, authorizeRoles('STUDENT'), getMyRequests);
router.get('/', authenticateUser, authorizeRoles('PRINCIPAL', 'ADMIN', 'HOD'), getAllRequests);
router.get('/:id', authenticateUser, getRequestById);
router.get('/:id/declaration', authenticateUser, downloadDeclaration);
router.post('/:id/reapply', authenticateUser, authorizeRoles('STUDENT'), reapplyRequest);

export default router;
