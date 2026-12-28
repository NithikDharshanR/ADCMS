import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { sessionService } from '../services/sessionService';
import { z } from 'zod';

const createSessionSchema = z.object({
  name: z.string(),
  start_date: z.string(),
  end_date: z.string(),
});

const enrollStudentsSchema = z.object({
  sessionId: z.number(),
  studentLoginIds: z.array(z.string()),
});

export const getSessions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await sessionService.getSessions();
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const createSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, start_date, end_date } = createSessionSchema.parse(req.body);
    const result = await sessionService.createSession({
      name,
      startDate: new Date(start_date),
      endDate: new Date(end_date),
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const getSessionById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await sessionService.getSessionById(parseInt(id));
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateSession = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, start_date, end_date, is_active } = req.body;
    const result = await sessionService.updateSession(parseInt(id), {
      name,
      startDate: start_date ? new Date(start_date) : undefined,
      endDate: end_date ? new Date(end_date) : undefined,
      isActive: is_active,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const enrollStudents = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sessionId, studentLoginIds } = enrollStudentsSchema.parse(req.body);
    const hodUserId = req.user!.id;
    const result = await sessionService.enrollStudents(sessionId, studentLoginIds, hodUserId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const uploadHODExcel = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel file' });
    }
    const hodUserId = req.user!.id;
    const result = await sessionService.processHODExcel(req.file.buffer, hodUserId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const assignRoles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { sessionId, assignments } = req.body;
    const result = await sessionService.assignRoles(sessionId, assignments);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
