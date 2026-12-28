import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { requestService } from '../services/requestService';
import { z } from 'zod';
import prisma from '../config/prisma';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import fs from 'fs';

const createRequestSchema = z.object({
  sessionId: z.number().optional(),
  type: z.string(),
});

export const createRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sessionId, type } = createRequestSchema.parse(req.body);
    const userId = req.user!.id;
    const result = await requestService.createRequest(userId, sessionId || null, type);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const getMyRequests = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const result = await requestService.getMyRequests(userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getRequestById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const roles = req.user!.roles;
    const result = await requestService.getRequestById(parseInt(id), userId, roles);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const reapplyRequest = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const result = await requestService.reapplyRequest(parseInt(id), userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const getAllRequests = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const roles = req.user!.roles;
    const result = await requestService.getAllRequests(userId, roles);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const downloadDeclaration = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const roles = req.user!.roles;
    
    const request = await prisma.request.findUnique({
      where: { id: parseInt(id) },
      include: { student: true }
    });

    if (!request) {
      throw new NotFoundError('Request not found');
    }

    // Authorization check
    const isOwner = request.student.userId === userId;
    const isStaff = roles.some(r => r !== 'STUDENT');

    if (!isOwner && !isStaff) {
      throw new ForbiddenError('You do not have permission to download this declaration');
    }
    
    if (!request.declarationPath) {
      return res.status(404).json({ message: 'Declaration PDF has not been generated yet. Please ensure all clearances are completed.' });
    }

    const filePath = request.declarationPath;
    
    // Check if file exists on disk
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Declaration PDF file not found on server. It might have been deleted.' });
    }
    res.download(filePath, `Clearance_Certificate_${id}.pdf`);
  } catch (err) {
    next(err);
  }
};
