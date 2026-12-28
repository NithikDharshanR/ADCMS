import express from 'express';
import { actionApproval, getApprovalsByRequestId, getPendingApprovals } from '../controllers/approvalController.ts';
import { authenticateUser, authorizeRoles } from '../middlewares/auth.ts';

const router = express.Router();

const STAFF_ROLES = ['FACULTY', 'HOD', 'PRINCIPAL', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF', 'ADMIN'];

router.get('/pending', authenticateUser, authorizeRoles(...STAFF_ROLES), getPendingApprovals);
router.post('/action', authenticateUser, authorizeRoles(...STAFF_ROLES), actionApproval);
router.get('/request/:requestId', authenticateUser, getApprovalsByRequestId);

export default router;
