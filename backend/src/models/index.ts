import { User } from './User';
import { Partner } from './Partner';
import { Donation } from './Donation';

// Define associations
Partner.hasMany(Donation, {
  foreignKey: 'partnerId',
  as: 'donations',
});

User.hasMany(Partner, {
  foreignKey: 'relationshipOwnerId',
  as: 'partners',
});

User.hasMany(Donation, {
  foreignKey: 'donatedForStaffId',
  as: 'donations',
});

export { User, Partner, Donation };
