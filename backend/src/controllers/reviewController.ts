import { Response, NextFunction } from 'express';
import { Review } from '../models/Review';
import { BorrowRequest } from '../models/BorrowRequest';
import { User } from '../models/User';
import { isDBConnected } from '../config/db';
import type { AuthRequest } from '../middleware/authenticate';

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

// ── POST /api/reviews ─────────────────────────────────────────────────────────
// Only allowed after a request is COMPLETED.
// Borrower reviews lender; lender reviews borrower.
export async function createReview(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { requestId, rating, comment = '' } = req.body as {
      requestId?: string; rating?: number; comment?: string;
    };

    if (!requestId || rating == null) {
      res.status(400).json({ success: false, message: 'requestId and rating are required' });
      return;
    }
    if (rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5' });
      return;
    }

    const request = await BorrowRequest.findById(requestId);
    if (!request) {
      res.status(404).json({ success: false, message: 'Request not found' }); return;
    }
    if (request.status !== 'COMPLETED') {
      res.status(400).json({ success: false, message: 'Reviews are only allowed on completed transactions' }); return;
    }

    // Determine reviewer's role
    const isBorrower = String(request.borrowerId) === req.userId;
    const isLender   = String(request.ownerId)    === req.userId;
    if (!isBorrower && !isLender) {
      res.status(403).json({ success: false, message: 'You are not a participant in this transaction' }); return;
    }

    const role         = isBorrower ? 'borrower' : 'lender';
    const reviewedUserId = isBorrower ? request.ownerId : request.borrowerId;

    // Block duplicate reviews
    const existing = await Review.findOne({ reviewerId: req.userId, requestId, role });
    if (existing) {
      res.status(409).json({ success: false, message: 'You have already reviewed this transaction' }); return;
    }

    const review = await Review.create({
      reviewerId:     req.userId,
      reviewedUserId,
      requestId,
      itemId:  request.itemId,
      rating,
      comment: comment.trim(),
      role,
    });

    // Recalculate average rating for the reviewed user
    const allReviews = await Review.find({ reviewedUserId });
    const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length;
    await User.findByIdAndUpdate(reviewedUserId, { rating: Math.round(avg * 10) / 10 });

    res.status(201).json({ success: true, review });
  } catch (err: unknown) {
    // Duplicate key — unique index violation
    if ((err as { code?: number }).code === 11000) {
      res.status(409).json({ success: false, message: 'You have already reviewed this transaction' });
      return;
    }
    next(err);
  }
}

// ── GET /api/reviews/user/:userId ─────────────────────────────────────────────
export async function getUserReviews(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const reviews = await Review.find({ reviewedUserId: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('reviewerId', 'name profilePhoto');

    const avg = reviews.length
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : null;

    res.status(200).json({ success: true, reviews, averageRating: avg, count: reviews.length });
  } catch (err) { next(err); }
}

// ── GET /api/reviews/request/:requestId/can-review ───────────────────────────
// Returns which roles have already been reviewed for a given request
export async function canReview(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const request = await BorrowRequest.findById(req.params.requestId);
    if (!request) { res.status(404).json({ success: false, message: 'Request not found' }); return; }

    const existing = await Review.find({ requestId: req.params.requestId, reviewerId: req.userId });
    const alreadyReviewed = existing.map(r => r.role);

    const isBorrower = String(request.borrowerId) === req.userId;
    const isLender   = String(request.ownerId)    === req.userId;
    const myRole     = isBorrower ? 'borrower' : isLender ? 'lender' : null;

    res.status(200).json({
      success: true,
      canReview: request.status === 'COMPLETED' && !!myRole && !alreadyReviewed.includes(myRole as 'borrower'|'lender'),
      alreadyReviewed,
      requestStatus: request.status,
    });
  } catch (err) { next(err); }
}
