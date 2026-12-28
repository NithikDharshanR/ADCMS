import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository';
import { AuthError, ValidationError } from '../utils/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN && /^\d+[smhdwy]?$/.test(process.env.JWT_EXPIRES_IN)) 
  ? process.env.JWT_EXPIRES_IN 
  : '24h';

export class AuthService {
  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);

    if (!user || !user.isActive) {
      throw new AuthError('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AuthError('Invalid credentials');
    }

    const roles = user.roleAssignments.map(ra => ra.role.name);
    const departmentId = user.roleAssignments[0]?.departmentId;

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        roles,
        departmentId,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN as any }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        departmentId
      },
    };
  }

  async resetPassword(email: string, newPassword: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new ValidationError('User not found');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userRepository.update(user.id, { passwordHash: hashedPassword });

    return { message: 'Password reset successful' };
  }
}

export const authService = new AuthService();
