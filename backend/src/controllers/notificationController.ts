import { Response, NextFunction } from 'express';
import { Notification } from '../models/Notification';
import { isDBConnected } from '../config/db';
import type { AuthRequest } from '../middleware/authenticate';

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

// ── GET /api/notifications ────────────────────────────────────────────────────
export async function getNotifications(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.userId, read: false });
    res.status(200).json({ success: true, notifications, unreadCount });
  } catch (err) { next(err); }
}

// ── PATCH /api/notifications/:id/read ────────────────────────────────────────
export async function markRead(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { read: true },
    );
    res.status(200).json({ success: true });
  } catch (err) { next(err); }
}

// ── PATCH /api/notifications/read-all ────────────────────────────────────────
export async function markAllRead(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    await Notification.updateMany({ userId: req.userId, read: false }, { read: true });
    res.status(200).json({ success: true });
  } catch (err) { next(err); }
}
