import { Response } from 'express';
import { Donation } from '../models/Donation';
import { Partner } from '../models/Partner';
import { AuthRequest } from '../types';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

export class DashboardController {
  async getMySupport(req: AuthRequest, res: Response): Promise<void> {
    try {
      const staffId = req.user!.id;

      // Get date ranges
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

      // Get all donations for accurate stats
      const allDonations = await Donation.findAll({
        where: { donatedForStaffId: staffId },
        attributes: ['status', 'amount'],
      });

      // Calculate stats
      const completedDonations = allDonations.filter(d => d.status === 'completed');
      const pendingDonations = allDonations.filter(d => d.status === 'pending');

      const totalRaised = completedDonations.reduce((sum, d) => sum + parseFloat(d.amount.toString()), 0);
      const completedAmount = totalRaised;
      const pendingAmount = pendingDonations.reduce((sum, d) => sum + parseFloat(d.amount.toString()), 0);

      // Get this month's completed donations
      const thisMonthAmount = await Donation.sum('amount', {
        where: {
          donatedForStaffId: staffId,
          status: 'completed',
          donationDate: { [Op.gte]: startOfMonth },
        },
      });

      // Get unique donor count
      const donorCount = await Donation.count({
        where: {
          donatedForStaffId: staffId,
          status: 'completed',
        },
        distinct: true,
        col: 'partnerId',
      });

      // Get recent donations (limited to 3)
      const recentDonations = await Donation.findAll({
        where: { donatedForStaffId: staffId },
        include: [
          {
            model: Partner,
            as: 'partner',
            attributes: ['id', 'type', 'firstName', 'lastName', 'organizationName'],
          },
        ],
        order: [['donationDate', 'DESC']],
        limit: 3,
      });

      // Get top partners
      const topPartners = await Partner.findAll({
        where: {
          relationshipOwnerId: staffId,
          totalDonated: { [Op.gt]: 0 },
        },
        order: [['totalDonated', 'DESC']],
        limit: 5,
      });

      res.json({
        success: true,
        data: {
          stats: {
            totalRaised,
            donorCount,
            thisMonth: thisMonthAmount || 0,
            completedCount: completedDonations.length,
            completedAmount,
            pendingCount: pendingDonations.length,
            pendingAmount,
            totalDonations: allDonations.length,
          },
          recentDonations,
          topPartners,
        },
      });
    } catch (error) {
      throw error;
    }
  }
}
