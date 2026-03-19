import { Response } from 'express';
import { Donation } from '../models/Donation';
import { Partner } from '../models/Partner';
import { User } from '../models/User';
import { AuthRequest } from '../types';
import { notFoundError, forbiddenError } from '../middleware/errorHandler';
import { Op } from 'sequelize';

export class DonationController {
  async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;
      const { status, startDate, endDate, limit } = req.query;

      const where: any = {
        donatedForStaffId: staffId,
      };

      if (status) {
        where.status = status;
      }

      if (startDate || endDate) {
        where.donationDate = {};
        if (startDate) {
          where.donationDate[Op.gte] = new Date(startDate as string);
        }
        if (endDate) {
          where.donationDate[Op.lte] = new Date(endDate as string);
        }
      }

      const queryOptions: any = {
        where,
        include: [
          {
            model: Partner,
            as: 'partner',
            attributes: ['id', 'type', 'firstName', 'lastName', 'organizationName', 'email'],
          },
        ],
        order: [['donationDate', 'DESC']],
      };

      if (limit) {
        queryOptions.limit = parseInt(limit as string, 10);
      }

      const donations = await Donation.findAll(queryOptions);

      res.json({
        success: true,
        data: donations,
      });
    } catch (error) {
      throw error;
    }
  }

  async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const donation = await Donation.findOne({
        where: {
          id,
          donatedForStaffId: staffId,
        },
        include: [
          {
            model: Partner,
            as: 'partner',
          },
          {
            model: User,
            as: 'donatedForStaff',
            attributes: ['id', 'firstName', 'lastName', 'email'],
          },
        ],
      });

      if (!donation) {
        throw notFoundError('Donation');
      }

      res.json({
        success: true,
        data: donation,
      });
    } catch (error) {
      throw error;
    }
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;

      // Verify partner belongs to staff
      const partner = await Partner.findOne({
        where: {
          id: req.body.partnerId,
          relationshipOwnerId: staffId,
        },
      });

      if (!partner) {
        throw forbiddenError('Partner not found or access denied');
      }

      const donationData: any = {
        ...req.body,
        donatedForStaffId: staffId,
        status: 'pending',
        currency: 'ETB',
      };

      if (req.file) {
        donationData.receiptFilePath = req.file.path;
        donationData.receiptFileName = req.file.filename;
      }

      const donation = await Donation.create(donationData);

      // Update partner stats
      const completedAmount = await Donation.sum('amount', {
        where: {
          partnerId: partner.id,
          status: 'completed',
        },
      });

      await partner.update({
        totalDonated: completedAmount || 0,
        lastDonationAt: new Date(),
      });

      const fullDonation = await Donation.findByPk(donation.id, {
        include: [
          {
            model: Partner,
            as: 'partner',
          },
        ],
      });

      res.status(201).json({
        success: true,
        message: 'Donation recorded successfully. Awaiting verification.',
        data: fullDonation,
      });
    } catch (error) {
      throw error;
    }
  }

  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const donation = await Donation.findOne({
        where: {
          id,
          donatedForStaffId: staffId,
        },
      });

      if (!donation) {
        throw notFoundError('Donation');
      }

      // Staff can only update pending donations
      if (donation.status !== 'pending') {
        throw forbiddenError('Cannot update non-pending donations');
      }

      const updateData: any = { ...req.body };

      if (req.file) {
        updateData.receiptFilePath = req.file.path;
        updateData.receiptFileName = req.file.filename;
      }

      await donation.update(updateData);

      const updatedDonation = await Donation.findByPk(donation.id, {
        include: [
          {
            model: Partner,
            as: 'partner',
          },
        ],
      });

      res.json({
        success: true,
        message: 'Donation updated successfully',
        data: updatedDonation,
      });
    } catch (error) {
      throw error;
    }
  }

  async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const staffId = req.user!.id;

      const donation = await Donation.findOne({
        where: {
          id,
          donatedForStaffId: staffId,
        },
      });

      if (!donation) {
        throw notFoundError('Donation');
      }

      // Staff can only delete pending donations
      if (donation.status !== 'pending') {
        throw forbiddenError('Cannot delete non-pending donations');
      }

      await donation.destroy();

      res.json({
        success: true,
        message: 'Donation deleted successfully',
      });
    } catch (error) {
      throw error;
    }
  }
}
