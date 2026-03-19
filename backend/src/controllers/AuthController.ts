import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { config } from '../config/config';
import { AuthRequest } from '../types';
import { unauthorizedError, notFoundError } from '../middleware/errorHandler';

export class AuthController {
  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email, isActive: true } });

      if (!user) {
        throw notFoundError('User');
      }

      if (user.role !== 'staff') {
        throw unauthorizedError('Access denied. Staff only.');
      }

      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        throw unauthorizedError('Invalid credentials');
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate tokens
      const accessToken = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN } as jwt.SignOptions
      );

      const refreshToken = jwt.sign(
        { id: user.id },
        config.JWT_REFRESH_SECRET,
        { expiresIn: config.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
      );

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async refreshToken(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw unauthorizedError('Refresh token required');
      }

      const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET) as { id: string };

      const user = await User.findByPk(decoded.id);

      if (!user || !user.isActive || user.role !== 'staff') {
        throw unauthorizedError('Invalid refresh token');
      }

      const accessToken = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
        },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN } as jwt.SignOptions
      );

      res.json({
        success: true,
        data: { accessToken },
      });
    } catch (error) {
      throw error;
    }
  }

  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await User.findByPk(req.user!.id, {
        attributes: { exclude: ['password'] },
      });

      if (!user) {
        throw notFoundError('User');
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      throw error;
    }
  }
}
