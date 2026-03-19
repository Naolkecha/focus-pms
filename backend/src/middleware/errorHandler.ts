import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational: boolean = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
  });
};

export const notFoundError = (resource: string): AppError => {
  return new AppError(404, `${resource} not found`);
};

export const validationError = (message: string): AppError => {
  return new AppError(400, message);
};

export const unauthorizedError = (message: string = 'Unauthorized'): AppError => {
  return new AppError(401, message);
};

export const forbiddenError = (message: string = 'Access denied'): AppError => {
  return new AppError(403, message);
};
