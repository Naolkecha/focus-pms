import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface PartnerAttributes {
  id: string;
  type: 'individual' | 'organization' | 'church' | 'corporate';
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country: string;
  relationshipOwnerId: string;
  interests?: string[];
  notes?: string;
  isActive: boolean;
  totalDonated: number;
  lastDonationAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PartnerCreationAttributes extends Optional<PartnerAttributes, 'id' | 'isActive' | 'totalDonated' | 'createdAt' | 'updatedAt'> {}

export class Partner extends Model<PartnerAttributes, PartnerCreationAttributes> implements PartnerAttributes {
  public id!: string;
  public type!: 'individual' | 'organization' | 'church' | 'corporate';
  public firstName?: string;
  public lastName?: string;
  public organizationName?: string;
  public email?: string;
  public phone?: string;
  public address?: string;
  public city?: string;
  public state?: string;
  public zipCode?: string;
  public country!: string;
  public relationshipOwnerId!: string;
  public interests?: string[];
  public notes?: string;
  public isActive!: boolean;
  public totalDonated!: number;
  public lastDonationAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  public get displayName(): string {
    if (this.type === 'individual') {
      return `${this.firstName} ${this.lastName}`;
    }
    return this.organizationName || 'Unknown';
  }
}

Partner.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    type: {
      type: DataTypes.ENUM('individual', 'organization', 'church', 'corporate'),
      allowNull: false,
      defaultValue: 'individual',
    },
    firstName: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    lastName: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    organizationName: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    zipCode: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Ethiopia',
    },
    relationshipOwnerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    interests: {
      type: DataTypes.JSON,
      allowNull: true,
      defaultValue: [],
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    totalDonated: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    lastDonationAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    tableName: 'partners',
    underscored: true,
  }
);
