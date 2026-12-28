import express from 'express';
import { getUsers, getUserById, updateUser, deleteUser, createUser } from '../controllers/userController.ts';
import { authenticateUser, authorizeRoles } from '../middlewares/auth.ts';

const router = express.Router();

router.get('/', authenticateUser, authorizeRoles('ADMIN', 'SUPER_ADMIN', 'HOD'), getUsers);
router.post('/', authenticateUser, authorizeRoles('ADMIN', 'SUPER_ADMIN'), createUser);
router.get('/:id', authenticateUser, getUserById);
router.put('/:id', authenticateUser, updateUser);
router.delete('/:id', authenticateUser, authorizeRoles('ADMIN', 'SUPER_ADMIN'), deleteUser);

export default router;
