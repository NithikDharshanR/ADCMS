import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthError, ForbiddenError } from '../utils/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    roles: string[];
    departmentId?: number;
  };
}

export const authenticateUser = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  let token: string | undefined;

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else {
    // Support both 'token' and 'access_token' query parameters
    const queryToken = req.query.token || req.query.access_token;
    if (queryToken) {
      if (Array.isArray(queryToken)) {
        token = queryToken[0] as string;
      } else {
        token = queryToken as string;
      }
    }
  }

  // Handle cases where token might be the string "null" or "undefined" from client-side template literals
  if (token === 'null' || token === 'undefined') {
    token = undefined;
  }

  if (!token) {
    throw new AuthError('No token provided');
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (err) {
    throw new AuthError('Invalid or expired token');
  }
};

export const authorizeRoles = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AuthError();
    }

    const hasRole = req.user.roles.some(role => roles.includes(role));
    if (!hasRole) {
      throw new ForbiddenError('You do not have permission to perform this action');
    }

    next();
  };
};
