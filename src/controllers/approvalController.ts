import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { approvalService } from '../services/approvalService';
import { z } from 'zod';

const actionApprovalSchema = z.object({
  approval_id: z.number(),
  status: z.enum(['APPROVED', 'REJECTED']),
  remarks: z.string().optional(),
});

export const actionApproval = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { approval_id, status, remarks } = actionApprovalSchema.parse(req.body);
    const userId = req.user!.id;
    const result = await approvalService.actionApproval(approval_id, userId, status, remarks);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getPendingApprovals = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const roles = req.user!.roles;
    const result = await approvalService.getPendingApprovals(userId, roles);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getApprovalsByRequestId = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { requestId } = req.params;
    const result = await approvalService.getApprovalsByRequestId(parseInt(requestId));
    res.json(result);
  } catch (err) {
    next(err);
  }
};
