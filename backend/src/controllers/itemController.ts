import { Response, NextFunction } from 'express';
import { Item } from '../models/Item';
import { User } from '../models/User';
import { cloudinary } from '../config/cloudinary';
import { isDBConnected } from '../config/db';
import type { AuthRequest } from '../middleware/authenticate';

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

/** Serialize an item for API responses — populate owner info inline */
async function serializeItem(item: InstanceType<typeof Item>) {
  const owner = await User.findById(item.ownerId).lean();
  return {
    id:          String(item._id),
    ownerId:     String(item.ownerId),
    owner: owner ? {
      id:           String(owner._id),
      name:         owner.name,
      profilePhoto: owner.profilePhoto,
      neighborhood: owner.neighborhood,
      rating:       owner.rating,
      verified:     owner.verified,
      itemsShared:  owner.itemsShared,
      successfulExchanges: owner.successfulExchanges,
    } : null,
    title:       item.title,
    description: item.description,
    category:    item.category,
    images:      item.images,
    condition:   item.condition,
    status:      item.status,
    pricePerDay: item.pricePerDay,
    lendingDurationDays: item.lendingDurationDays,
    location: {
      locality:    item.location.locality,
      city:        item.location.city,
      coordinates: item.location.coordinates, // [lng, lat]
    },
    currentBorrowerId:  item.currentBorrowerId ? String(item.currentBorrowerId) : null,
    currentRequestId:   item.currentRequestId  ? String(item.currentRequestId)  : null,
    borrowedAt:         item.borrowedAt,
    expectedReturnDate: item.expectedReturnDate,
    tags:      item.tags,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

// ── POST /api/items ───────────────────────────────────────────────────────────
export async function createItem(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const {
      title, description, category, condition,
      pricePerDay, lendingDurationDays, tags,
      latitude, longitude, locality, city,
    } = req.body as Record<string, string>;

    if (!title?.trim() || !description?.trim() || !category || !condition) {
      res.status(400).json({ success: false, message: 'title, description, category and condition are required' });
      return;
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({ success: false, message: 'Valid latitude and longitude are required' });
      return;
    }

    // Upload images from multipart to Cloudinary
    const imageUrls: string[] = [];
    const files = req.files as Express.Multer.File[] | undefined;
    if (files && files.length > 0) {
      for (const file of files) {
        const url = await new Promise<string>((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'neighbourly/items', resource_type: 'image' },
            (err, result) => err || !result ? reject(err) : resolve(result.secure_url),
          );
          stream.end(file.buffer);
        });
        imageUrls.push(url);
      }
    }

    const item = await Item.create({
      ownerId:     req.userId,
      title:       title.trim(),
      description: description.trim(),
      category,
      images:      imageUrls,
      condition,
      pricePerDay: pricePerDay ? parseFloat(pricePerDay) : null,
      lendingDurationDays: lendingDurationDays ? parseInt(lendingDurationDays) : null,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t: string) => t.trim())) : [],
      location: {
        type: 'Point',
        coordinates: [lng, lat],
        locality: locality ?? '',
        city:     city     ?? '',
      },
    });

    // Increment owner's items shared count
    await User.findByIdAndUpdate(req.userId, { $inc: { itemsShared: 1 } });

    res.status(201).json({ success: true, item: await serializeItem(item) });
  } catch (err) { next(err); }
}

// ── GET /api/items/nearby ─────────────────────────────────────────────────────
export async function getNearbyItems(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const {
      lat, lng, radius = '5000',
      category, keyword, availability, page = '1', limit = '20',
    } = req.query as Record<string, string>;

    const pageNum  = Math.max(1, parseInt(page)  || 1);
    const limitNum = Math.min(50, parseInt(limit) || 20);
    const skip     = (pageNum - 1) * limitNum;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};

    // ── Geo filter ─────────────────────────────────────────────────────────
    // Use $geoWithin + $centerSphere instead of $nearSphere.
    // $nearSphere is incompatible with $or in the same find() query on Atlas.
    // $geoWithin works alongside all other query operators.
    const parsedLat = lat ? parseFloat(lat) : NaN;
    const parsedLng = lng ? parseFloat(lng) : NaN;
    const hasCoords = !isNaN(parsedLat) && !isNaN(parsedLng);

    if (hasCoords) {
      const radiusMeters = Math.min(parseInt(radius) || 5000, 50000);
      const radiusRadians = radiusMeters / 6378100; // Earth radius in metres
      query.location = {
        $geoWithin: {
          $centerSphere: [[parsedLng, parsedLat], radiusRadians],
        },
      };
    }

    // ── Other filters ──────────────────────────────────────────────────────
    if (category && category !== 'All') query.category = category;

    // Default: show all non-unavailable items
    if (availability === 'available') {
      query.status = 'AVAILABLE';
    } else {
      query.status = { $ne: 'UNAVAILABLE' };
    }

    // Keyword search — works safely alongside $geoWithin
    if (keyword?.trim()) {
      const re = { $regex: keyword.trim(), $options: 'i' };
      query.$or = [
        { title:       re },
        { description: re },
        { tags:        re },
      ];
    }

    // ── Query ──────────────────────────────────────────────────────────────
    const [items, total] = await Promise.all([
      Item.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum).lean(),
      Item.countDocuments(query),
    ]);

    // ── Serialize + attach distance ────────────────────────────────────────
    const serialized = await Promise.all(
      items.map(async (item) => {
        const owner = await User.findById(item.ownerId).lean();
        const distanceMeters = hasCoords
          ? Math.round(calculateDistance(
              parsedLat, parsedLng,
              item.location.coordinates[1],
              item.location.coordinates[0],
            ))
          : null;

        return {
          id:          String(item._id),
          ownerId:     String(item.ownerId),
          owner: owner ? {
            id:           String(owner._id),
            name:         owner.name,
            profilePhoto: owner.profilePhoto,
            rating:       owner.rating,
            verified:     owner.verified,
            neighborhood: owner.neighborhood,
          } : null,
          title:       item.title,
          description: item.description,
          category:    item.category,
          images:      item.images,
          condition:   item.condition,
          status:      item.status,
          pricePerDay: item.pricePerDay,
          location:    { locality: item.location.locality, city: item.location.city },
          distanceMeters,
          tags:        item.tags,
          createdAt:   item.createdAt,
        };
      }),
    );

    // Sort by distance when coords are available (closest first)
    if (hasCoords) {
      serialized.sort((a, b) => (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity));
    }

    res.status(200).json({ success: true, items: serialized, total, page: pageNum });
  } catch (err) { next(err); }
}

// ── GET /api/items/:id ────────────────────────────────────────────────────────
export async function getItemById(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const item = await Item.findById(req.params.id);
    if (!item) { res.status(404).json({ success: false, message: 'Item not found' }); return; }
    res.status(200).json({ success: true, item: await serializeItem(item) });
  } catch (err) { next(err); }
}

// ── PATCH /api/items/:id ──────────────────────────────────────────────────────
export async function updateItem(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const item = await Item.findById(req.params.id);
    if (!item) { res.status(404).json({ success: false, message: 'Item not found' }); return; }
    if (String(item.ownerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Not authorised' }); return;
    }

    const allowed = ['title','description','category','condition','pricePerDay','lendingDurationDays','tags','status'] as const;
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (item as any)[key] = req.body[key];
      }
    }
    await item.save();
    res.status(200).json({ success: true, item: await serializeItem(item) });
  } catch (err) { next(err); }
}

// ── DELETE /api/items/:id ─────────────────────────────────────────────────────
export async function deleteItem(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const item = await Item.findById(req.params.id);
    if (!item) { res.status(404).json({ success: false, message: 'Item not found' }); return; }
    if (String(item.ownerId) !== req.userId) {
      res.status(403).json({ success: false, message: 'Not authorised' }); return;
    }
    if (item.status === 'BORROWED') {
      res.status(400).json({ success: false, message: 'Cannot delete a currently borrowed item' }); return;
    }
    // Cancel all pending/accepted requests for this item
    await (await import('../models/BorrowRequest')).BorrowRequest.updateMany(
      { itemId: item._id, status: { $in: ['PENDING', 'ACCEPTED'] } },
      { status: 'DECLINED', declineReason: 'Item was removed by the owner' },
    );
    await item.deleteOne();
    await User.findByIdAndUpdate(req.userId, { $inc: { itemsShared: -1 } });
    res.status(200).json({ success: true, message: 'Item deleted' });
  } catch (err) { next(err); }
}

// ── GET /api/items/mine ───────────────────────────────────────────────────────
export async function getMyItems(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const items = await Item.find({ ownerId: req.userId }).sort({ createdAt: -1 });
    const serialized = await Promise.all(items.map(serializeItem));
    res.status(200).json({ success: true, items: serialized });
  } catch (err) { next(err); }
}

// ── Haversine distance (metres) ───────────────────────────────────────────────
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1)*Math.cos(φ2)*Math.sin(Δλ/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}
