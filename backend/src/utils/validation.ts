import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';
import { validationError } from '../middleware/errorHandler';

export const partnerSchema = Joi.object({
  type: Joi.string().valid('individual', 'organization', 'church', 'corporate').required(),
  firstName: Joi.when('type', {
    is: 'individual',
    then: Joi.string().min(2).max(50).required(),
    otherwise: Joi.string().optional().allow('', null),
  }),
  lastName: Joi.when('type', {
    is: 'individual',
    then: Joi.string().min(2).max(50).required(),
    otherwise: Joi.string().optional().allow('', null),
  }),
  organizationName: Joi.when('type', {
    is: Joi.not('individual'),
    then: Joi.string().min(2).max(100).required(),
    otherwise: Joi.string().optional().allow('', null),
  }),
  email: Joi.string().email().optional().allow('', null),
  phone: Joi.string().pattern(/^[\+]?[\d\s\-\(\)]{7,20}$/).optional().allow('', null),
  address: Joi.string().max(500).optional().allow('', null),
  city: Joi.string().max(50).optional().allow('', null),
  state: Joi.string().max(50).optional().allow('', null),
  zipCode: Joi.string().max(20).optional().allow('', null),
  country: Joi.string().max(50).default('Ethiopia'),
  interests: Joi.array().items(Joi.string()).optional(),
  notes: Joi.string().max(1000).optional().allow('', null),
});

export const donationSchema = Joi.object({
  partnerId: Joi.string().uuid().required(),
  amount: Joi.number().positive().precision(2).required(),
  currency: Joi.string().length(3).uppercase().default('ETB'),
  paymentMethod: Joi.string().valid('cash', 'check', 'credit_card', 'bank_transfer', 'mobile_money', 'online', 'other').required(),
  paymentReference: Joi.string().max(100).optional().allow('', null),
  status: Joi.string().valid('pending', 'completed', 'failed', 'refunded').optional(),
  donationDate: Joi.date().iso().default(() => new Date()),
  notes: Joi.string().max(1000).optional().allow('', null),
}).unknown(true);

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const validate = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      next(validationError(errorMessage));
      return;
    }

    req.body = value;
    next();
  };
};
