import express from 'express';
import multer from 'multer';
import { uploadBulkApprovals } from '../controllers/excelController.ts';
import { authenticateUser, authorizeRoles } from '../middlewares/auth.ts';

const router = express.Router();

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.mimetype === 'application/vnd.ms-excel') {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files are allowed'));
    }
  }
});

/**
 * @route   POST /api/approvals/upload-excel
 * @desc    Bulk update approvals via Excel upload
 * @access  Faculty, HOD, Dept Staff
 */
router.post(
  '/upload-excel',
  authenticateUser,
  authorizeRoles('FACULTY', 'HOD', 'DEPT_STAFF', 'COORDINATOR'),
  upload.single('file'),
  uploadBulkApprovals
);

export default router;
