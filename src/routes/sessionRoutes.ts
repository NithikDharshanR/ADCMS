import express from 'express';
import multer from 'multer';
import { createSession, enrollStudents, assignRoles, getSessionById, getSessions, updateSession, uploadHODExcel } from '../controllers/sessionController.ts';
import { authenticateUser, authorizeRoles } from '../middlewares/auth.ts';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/create', authenticateUser, authorizeRoles('ADMIN', 'SUPER_ADMIN'), createSession);
router.post('/enroll-students', authenticateUser, authorizeRoles('HOD', 'ADMIN'), enrollStudents);
router.post('/assign-roles', authenticateUser, authorizeRoles('HOD', 'ADMIN'), assignRoles);
router.post('/upload-hod-excel', authenticateUser, authorizeRoles('HOD'), upload.single('file'), uploadHODExcel);
router.get('/', authenticateUser, getSessions);
router.get('/:id', authenticateUser, getSessionById);
router.put('/:id', authenticateUser, authorizeRoles('ADMIN', 'SUPER_ADMIN'), updateSession);

export default router;
