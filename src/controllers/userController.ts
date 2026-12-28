import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/userService';
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  first_name: z.string(),
  last_name: z.string(),
  role: z.string(),
  department_id: z.number().optional(),
});

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await userService.getUsers();
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, first_name, last_name, role, department_id } = createUserSchema.parse(req.body);
    const result = await userService.createUser({
      email,
      password_hash: password,
      firstName: first_name,
      lastName: last_name,
      role,
      departmentId: department_id,
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await userService.getUserById(parseInt(id));
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, is_active } = req.body;
    const result = await userService.updateUser(parseInt(id), {
      firstName: first_name,
      lastName: last_name,
      isActive: is_active,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await userService.deleteUser(parseInt(id));
    res.json(result);
  } catch (err) {
    next(err);
  }
};
