import { Response } from 'express';
import { Partner } from '../models/Partner';
import { AuthRequest } from '../types';
import { notFoundError, forbiddenError } from '../middleware/errorHandler';
import { Op } from 'sequelize';

export class PartnerController {
  async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;
      const { search, type, isActive } = req.query;

      const where: any = {
        relationshipOwnerId: staffId,
      };

      if (search) {
        where[Op.or] = [
          { firstName: { [Op.like]: `%${search}%` } },
          { lastName: { [Op.like]: `%${search}%` } },
          { organizationName: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ];
      }

      if (type) {
        where.type = type;
      }

      if (isActive !== undefined) {
        where.isActive = isActive === 'true';
      }

      const partners = await Partner.findAll({
        where,
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: partners,
      });
    } catch (error) {
      throw error;
    }
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const partner = await Partner.findOne({
        where: {
          id,
          relationshipOwnerId: staffId,
        },
      });

      if (!partner) {
        throw notFoundError('Partner');
      }

      res.json({
        success: true,
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;

      const partner = await Partner.create({
        ...req.body,
        relationshipOwnerId: staffId,
      });

      res.status(201).json({
        success: true,
        message: 'Partner created successfully',
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const partner = await Partner.findOne({
        where: {
          id,
          relationshipOwnerId: staffId,
        },
      });

      if (!partner) {
        throw notFoundError('Partner');
      }

      await partner.update(req.body);

      res.json({
        success: true,
        message: 'Partner updated successfully',
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const partner = await Partner.findOne({
        where: {
          id,
          relationshipOwnerId: staffId,
        },
      });

      if (!partner) {
        throw notFoundError('Partner');
      }

      await partner.update({ isActive: false });

      res.json({
        success: true,
        message: 'Partner deactivated successfully',
      });
    } catch (error) {
      throw error;
    }
  }

  async getStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;

      const [totalPartners, activePartners] = await Promise.all([
        Partner.count({ where: { relationshipOwnerId: staffId } }),
        Partner.count({ where: { relationshipOwnerId: staffId, isActive: true } }),
      ]);

      res.json({
        success: true,
        data: {
          totalPartners,
          activePartners,
          inactivePartners: totalPartners - activePartners,
        },
      });
    } catch (error) {
      throw error;
    }
  }
}
