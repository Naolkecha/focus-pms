import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { Partner } from './Partner';
import { User } from './User';

interface DonationAttributes {
  id: string;
  partnerId: string;
  donatedForStaffId: string;
  amount: number;
  currency: string;
  paymentMethod: 'cash' | 'check' | 'credit_card' | 'bank_transfer' | 'mobile_money' | 'online' | 'other';
  paymentReference?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  donationDate: Date;
  notes?: string;
  receiptFilePath?: string;
  receiptFileName?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface DonationCreationAttributes extends Optional<DonationAttributes, 'id' | 'status' | 'createdAt' | 'updatedAt'> {}

export class Donation extends Model<DonationAttributes, DonationCreationAttributes> implements DonationAttributes {
  public id!: string;
  public partnerId!: string;
  public donatedForStaffId!: string;
  public amount!: number;
  public currency!: string;
  public paymentMethod!: 'cash' | 'check' | 'credit_card' | 'bank_transfer' | 'mobile_money' | 'online' | 'other';
  public paymentReference?: string;
  public status!: 'pending' | 'completed' | 'failed' | 'refunded';
  public donationDate!: Date;
  public notes?: string;
  public receiptFilePath?: string;
  public receiptFileName?: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public partner?: Partner;
  public donatedForStaff?: User;

  public get receiptUrl(): string | null {
    if (!this.receiptFilePath) return null;
    const urlPath = this.receiptFilePath.replace(/\\/g, '/');
    return `/${urlPath}`;
  }

  public toJSON(): any {
    const values: any = Object.assign({}, this.get());
    values.receiptUrl = this.receiptUrl;
    return values;
  }
}

Donation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    partnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'partners',
        key: 'id',
      },
    },
    donatedForStaffId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0.01,
      },
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'ETB',
    },
    paymentMethod: {
      type: DataTypes.ENUM('cash', 'check', 'credit_card', 'bank_transfer', 'mobile_money', 'online', 'other'),
      allowNull: false,
      defaultValue: 'bank_transfer',
    },
    paymentReference: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending',
    },
    donationDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    receiptFilePath: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    receiptFileName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'donations',
    underscored: true,
  }
);

// Define associations
Donation.belongsTo(Partner, {
  foreignKey: 'partnerId',
  as: 'partner',
});

Donation.belongsTo(User, {
  foreignKey: 'donatedForStaffId',
  as: 'donatedForStaff',
});
