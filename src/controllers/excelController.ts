import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { parseExcel } from '../utils/excelParser';
import { approvalService } from '../services/approvalService';

export const uploadBulkApprovals = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel file' });
    }

    const approverId = req.user!.id;
    const rows = parseExcel(req.file.buffer);
    
    if (rows.length === 0) {
      return res.status(400).json({ message: 'No valid data found in Excel file. Ensure columns are Roll_No, Status, and Remarks.' });
    }

    const result = await approvalService.bulkActionApprovals(rows, approverId);

    res.json({
      message: 'Bulk upload processed',
      summary: {
        total: rows.length,
        success: result.success,
        failed: result.failed
      },
      errors: result.errors
    });
  } catch (err) {
    next(err);
  }
};
