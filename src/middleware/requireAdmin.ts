import { Request, Response, NextFunction } from 'express';

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = (req as any).user as { role?: string } | undefined;

  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  next();
};
