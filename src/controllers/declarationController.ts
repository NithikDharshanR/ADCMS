import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/prisma';
import fs from 'fs';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export const downloadDeclaration = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const roles = req.user!.roles;

    const request = await prisma.request.findUnique({
      where: { id: parseInt(id) },
      include: { student: true }
    });

    if (!request) throw new NotFoundError('Request not found');

    // Access Control
    const isOwner = request.student.userId === userId;
    const isAdmin = roles.some(r => ['ADMIN', 'SUPER_ADMIN', 'PRINCIPAL'].includes(r));
    
    if (!isOwner && !isAdmin) {
      throw new ForbiddenError('Unauthorized to download this declaration');
    }

    if (!request.declarationPath) {
      throw new NotFoundError('Declaration PDF not yet generated for this request');
    }

    const filePath = request.declarationPath;

    if (!fs.existsSync(filePath)) {
      throw new NotFoundError('PDF file not found on server');
    }

    res.download(filePath, `Clearance_Certificate_${id}.pdf`);
  } catch (err) {
    next(err);
  }
};
