import { Response, NextFunction } from 'express';
import type { Types } from 'mongoose';
import mongoose from 'mongoose';
import { BorrowRequest } from '../models/BorrowRequest';
import { Item } from '../models/Item';
import { User } from '../models/User';
import { isDBConnected } from '../config/db';
import { notify } from '../utils/notify';
import type { AuthRequest } from '../middleware/authenticate';

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

/** Validate that a route param is a valid MongoDB ObjectId */
function validateId(id: string | undefined, res: Response, label = 'ID'): boolean {
  if (!id || id === 'undefined' || id === 'null') {
    res.status(400).json({ success: false, message: `${label} is missing` });
    return false;
  }
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ success: false, message: `${label} is not a valid ObjectId` });
    return false;
  }
  return true;
}

/** Serialize a BorrowRequest into a plain object with `id` (not `_id`) */
function serializeRequest(r: InstanceType<typeof BorrowRequest>) {
  return {
    id:         String(r._id),
    borrowerId: String(r.borrowerId),
    ownerId:    String(r.ownerId),
    itemId:     String(r.itemId),
    message:    r.message,
    startDate:  r.startDate,
    endDate:    r.endDate,
    status:     r.status,
    declineReason: r.declineReason,
    completedAt:   r.completedAt,
    createdAt:  r.createdAt,
    updatedAt:  r.updatedAt,
  };
}

/**
 * Convert a populated Mongoose request document into a plain JSON-safe object.
 * The critical issue: Mongoose `.populate()` returns documents where the top-level
 * `_id` is an ObjectId, but sub-documents' `_id` fields are also ObjectIds.
 * We must convert all ObjectIds to strings AND ensure a top-level `id` field exists.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializePopulated(r: any) {
  // Use lean-style plain object — avoid toObject() which can leave ObjectId instances
  const plain = r.toObject({ versionKey: false, flattenObjectIds: false });

  // Helper: convert anything that looks like an ObjectId to a string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const toStr = (v: any): string => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (typeof v.toHexString === 'function') return v.toHexString();
    if (v._id) return toStr(v._id);
    return String(v);
  };

  const result = {
    id:            toStr(plain._id),
    borrowerId:    plain.borrowerId && typeof plain.borrowerId === 'object' && !plain.borrowerId.toHexString
      ? { ...plain.borrowerId, id: toStr(plain.borrowerId._id), _id: toStr(plain.borrowerId._id) }
      : toStr(plain.borrowerId),
    ownerId:       plain.ownerId && typeof plain.ownerId === 'object' && !plain.ownerId.toHexString
      ? { ...plain.ownerId, id: toStr(plain.ownerId._id), _id: toStr(plain.ownerId._id) }
      : toStr(plain.ownerId),
    itemId:        plain.itemId && typeof plain.itemId === 'object' && !plain.itemId.toHexString
      ? { ...plain.itemId, id: toStr(plain.itemId._id), _id: toStr(plain.itemId._id) }
      : toStr(plain.itemId),
    message:       plain.message ?? '',
    startDate:     plain.startDate,
    endDate:       plain.endDate,
    status:        plain.status,
    declineReason: plain.declineReason ?? '',
    completedAt:   plain.completedAt ?? null,
    createdAt:     plain.createdAt,
    updatedAt:     plain.updatedAt,
  };

  return result;
}

// ── POST /api/requests ────────────────────────────────────────────────────────
export async function createRequest(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { itemId, message = '', startDate, endDate } = req.body as {
      itemId?: string; message?: string; startDate?: string; endDate?: string;
    };

    if (!itemId || !startDate || !endDate) {
      res.status(400).json({ success: false, message: 'itemId, startDate and endDate are required' });
      return;
    }

    const item = await Item.findById(itemId);
    if (!item) { res.status(404).json({ success: false, message: 'Item not found' }); return; }
    if (String(item.ownerId) === req.userId) {
      res.status(400).json({ success: false, message: 'You cannot request your own item' }); return;
    }
    if (item.status !== 'AVAILABLE') {
      res.status(409).json({ success: false, message: 'Item is not currently available' }); return;
    }

    // Block duplicate pending requests from same borrower
    const existing = await BorrowRequest.findOne({
      itemId, borrowerId: req.userId, status: 'PENDING',
    });
    if (existing) {
      res.status(409).json({ success: false, message: 'You already have a pending request for this item' });
      return;
    }

    const request = await BorrowRequest.create({
      borrowerId: req.userId,
      ownerId:    item.ownerId,
      itemId,
      message,
      startDate:  new Date(startDate),
      endDate:    new Date(endDate),
    });

    // Mark item as REQUESTED
    await Item.findByIdAndUpdate(itemId, { status: 'REQUESTED' });

    const borrower = await User.findById(req.userId).lean();
    await notify(
      {
        userId: item.ownerId as Types.ObjectId,
        type:   'REQUEST_RECEIVED',
        title:  'New borrow request',
        body:   `${borrower?.name ?? 'Someone'} wants to borrow your "${item.title}"`,
        link:   `/requests`,
        refId:  request._id,
      },
      (req as unknown as { io?: import('socket.io').Server }).io,
    );

    res.status(201).json({ success: true, request: serializeRequest(request) });
  } catch (err) { next(err); }
}

// ── GET /api/requests/sent ────────────────────────────────────────────────────
export async function getSentRequests(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const requests = await BorrowRequest.find({ borrowerId: req.userId })
      .sort({ createdAt: -1 })
      .populate('itemId', 'title images category status id')
      .populate('ownerId', 'name profilePhoto rating verified');

    res.status(200).json({ success: true, requests: requests.map(serializePopulated) });
  } catch (err) { next(err); }
}

// ── GET /api/requests/received ────────────────────────────────────────────────
export async function getReceivedRequests(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const requests = await BorrowRequest.find({ ownerId: req.userId })
      .sort({ createdAt: -1 })
      .populate('itemId', 'title images category status')
      .populate('borrowerId', 'name profilePhoto rating verified neighborhood');

    res.status(200).json({ success: true, requests: requests.map(serializePopulated) });
  } catch (err) { next(err); }
}

// ── PATCH /api/requests/:id/accept ────────────────────────────────────────────
export async function acceptRequest(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  if (!validateId(req.params.id, res, 'Request ID')) return;
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) { res.status(404).json({ success: false, message: 'Request not found' }); return; }
    if (String(request.ownerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Not authorised' }); return;
    }
    if (request.status !== 'PENDING') {
      res.status(400).json({ success: false, message: 'Only pending requests can be accepted' }); return;
    }

    const item = await Item.findById(request.itemId);
    if (!item || item.status === 'BORROWED') {
      res.status(409).json({ success: false, message: 'Item is already borrowed' }); return;
    }

    // Atomic: accept this request + decline all other pending ones for same item
    await BorrowRequest.updateMany(
      { itemId: request.itemId, _id: { $ne: request._id }, status: 'PENDING' },
      { status: 'DECLINED', declineReason: 'Another request was accepted' },
    );

    request.status = 'ACCEPTED';
    await request.save();

    await Item.findByIdAndUpdate(request.itemId, {
      status:             'BORROWED',
      currentBorrowerId:  request.borrowerId,
      currentRequestId:   request._id,
      borrowedAt:         new Date(),
      expectedReturnDate: request.endDate,
    });

    const owner = await User.findById(req.userId).lean();
    await notify(
      {
        userId: request.borrowerId,
        type:   'REQUEST_ACCEPTED',
        title:  'Request accepted!',
        body:   `${owner?.name ?? 'The owner'} accepted your request. Go pick it up!`,
        link:   `/requests`,
        refId:  request._id,
      },
      (req as unknown as { io?: import('socket.io').Server }).io,
    );

    res.status(200).json({ success: true, request: serializeRequest(request) });
  } catch (err) { next(err); }
}

// ── PATCH /api/requests/:id/decline ──────────────────────────────────────────
export async function declineRequest(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  if (!validateId(req.params.id, res, 'Request ID')) return;
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) { res.status(404).json({ success: false, message: 'Request not found' }); return; }
    if (String(request.ownerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Not authorised' }); return;
    }
    if (request.status !== 'PENDING') {
      res.status(400).json({ success: false, message: 'Only pending requests can be declined' }); return;
    }

    request.status = 'DECLINED';
    request.declineReason = req.body.reason ?? '';
    await request.save();

    // If no other pending requests exist, set item back to AVAILABLE
    const otherPending = await BorrowRequest.findOne({
      itemId: request.itemId, status: 'PENDING',
    });
    if (!otherPending) {
      await Item.findByIdAndUpdate(request.itemId, { status: 'AVAILABLE' });
    }

    await notify(
      {
        userId: request.borrowerId,
        type:   'REQUEST_DECLINED',
        title:  'Request declined',
        body:   `Your borrow request was declined.${request.declineReason ? ' Reason: ' + request.declineReason : ''}`,
        link:   `/requests`,
        refId:  request._id,
      },
      (req as unknown as { io?: import('socket.io').Server }).io,
    );

    res.status(200).json({ success: true, request: serializeRequest(request) });
  } catch (err) { next(err); }
}

// ── PATCH /api/requests/:id/cancel ───────────────────────────────────────────
export async function cancelRequest(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  if (!validateId(req.params.id, res, 'Request ID')) return;
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) { res.status(404).json({ success: false, message: 'Request not found' }); return; }
    if (String(request.borrowerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Not authorised' }); return;
    }
    if (!['PENDING'].includes(request.status)) {
      res.status(400).json({ success: false, message: 'Only pending requests can be cancelled' }); return;
    }

    request.status = 'CANCELLED';
    await request.save();

    const otherPending = await BorrowRequest.findOne({ itemId: request.itemId, status: 'PENDING' });
    if (!otherPending) {
      await Item.findByIdAndUpdate(request.itemId, { status: 'AVAILABLE' });
    }

    res.status(200).json({ success: true, request: serializeRequest(request) });
  } catch (err) { next(err); }
}

// ── PATCH /api/requests/:id/return ───────────────────────────────────────────
export async function returnItem(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  if (!validateId(req.params.id, res, 'Request ID')) return;
  try {
    const request = await BorrowRequest.findById(req.params.id);
    if (!request) { res.status(404).json({ success: false, message: 'Request not found' }); return; }
    if (String(request.borrowerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Only the borrower can mark an item as returned' }); return;
    }
    if (request.status !== 'ACCEPTED') {
      res.status(400).json({ success: false, message: 'Item must be in ACCEPTED/BORROWED state to return' }); return;
    }

    request.status = 'COMPLETED';
    request.completedAt = new Date();
    await request.save();

    await Item.findByIdAndUpdate(request.itemId, {
      status:             'AVAILABLE',
      currentBorrowerId:  null,
      currentRequestId:   null,
      borrowedAt:         null,
      expectedReturnDate: null,
    });

    // Increment successful exchanges for both parties
    await User.findByIdAndUpdate(request.borrowerId, { $inc: { successfulExchanges: 1 } });
    await User.findByIdAndUpdate(request.ownerId,    { $inc: { successfulExchanges: 1 } });

    const item = await Item.findById(request.itemId).lean();
    const borrower = await User.findById(req.userId).lean();
    await notify(
      {
        userId: request.ownerId,
        type:   'ITEM_RETURNED',
        title:  'Item returned',
        body:   `${borrower?.name ?? 'The borrower'} returned "${item?.title ?? 'your item'}"`,
        link:   `/requests`,
        refId:  request._id,
      },
      (req as unknown as { io?: import('socket.io').Server }).io,
    );

    res.status(200).json({ success: true, request: serializeRequest(request) });
  } catch (err) { next(err); }
}
