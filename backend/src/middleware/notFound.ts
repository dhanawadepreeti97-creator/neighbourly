import { Request, Response, NextFunction } from 'express';

/**
 * Catch-all middleware for undefined routes.
 * Register this AFTER all route definitions, BEFORE the error handler.
 */
export function notFound(req: Request, res: Response, next: NextFunction): void {
  const error = new Error(`Not Found — ${req.method} ${req.originalUrl}`) as Error & {
    statusCode: number;
  };
  error.statusCode = 404;
  next(error);
}
