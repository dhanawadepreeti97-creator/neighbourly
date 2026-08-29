import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { isDBConnected } from '../config/db';
import { cloudinary } from '../config/cloudinary';
import type { AuthRequest } from '../middleware/authenticate';

// ── Helpers ───────────────────────────────────────────────────────────────────

function signToken(userId: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET not set');
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? '7d') as jwt.SignOptions['expiresIn'];
  return jwt.sign({ id: userId }, secret, { expiresIn });
}

function publicUser(user: InstanceType<typeof User>) {
  return {
    id:           String(user._id),
    name:         user.name,
    email:        user.email,
    phone:        user.phone,
    role:         user.role,
    profilePhoto: user.profilePhoto,
    neighborhood: user.neighborhood,
    location:     user.location,
    rating:       user.rating,
    itemsShared:  user.itemsShared,
    successfulExchanges: user.successfulExchanges,
    verified:     user.verified,
    createdAt:    user.createdAt,
  };
}

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({
      success: false,
      message: 'Database unavailable. Please try again shortly.',
    });
    return false;
  }
  return true;
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
export async function register(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { name, email, password, phone = '', neighborhood = '' } = req.body as {
      name?: string; email?: string; password?: string;
      phone?: string; neighborhood?: string;
    };

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400).json({ success: false, message: 'Name, email and password are required' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      res.status(409).json({ success: false, message: 'An account with that email already exists' });
      return;
    }

    const user = await User.create({
      name: name.trim(), email: email.toLowerCase().trim(),
      password, phone, neighborhood,
    });
    const token = signToken(String(user._id));

    res.status(201).json({ success: true, message: 'Account created', token, user: publicUser(user) });
  } catch (err) { next(err); }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
export async function login(
  req: Request, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email?.trim() || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    const token = signToken(String(user._id));
    res.status(200).json({ success: true, message: 'Logged in', token, user: publicUser(user) });
  } catch (err) { next(err); }
}

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
export async function getMe(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const user = await User.findById(req.userId);
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.status(200).json({ success: true, user: publicUser(user) });
  } catch (err) { next(err); }
}

// ── PATCH /api/auth/location ──────────────────────────────────────────────────
export async function updateLocation(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { latitude, longitude, city, locality } = req.body as {
      latitude?: number; longitude?: number; city?: string; locality?: string;
    };

    if (latitude == null || longitude == null) {
      res.status(400).json({ success: false, message: 'latitude and longitude are required' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: {
          'location.latitude':    latitude,
          'location.longitude':   longitude,
          'location.city':        city    ?? '',
          'location.locality':    locality ?? '',
          'location.lastUpdated': new Date(),
        },
      },
      { new: true },
    );
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.status(200).json({ success: true, location: user.location });
  } catch (err) { next(err); }
}

// ── PATCH /api/auth/profile ───────────────────────────────────────────────────
export async function updateProfile(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { name, phone, neighborhood } = req.body as {
      name?: string; phone?: string; neighborhood?: string;
    };

    const updates: Record<string, string> = {};
    if (name?.trim())         updates.name         = name.trim();
    if (phone !== undefined)  updates.phone        = phone.trim();
    if (neighborhood !== undefined) updates.neighborhood = neighborhood.trim();

    const user = await User.findByIdAndUpdate(req.userId, { $set: updates }, { new: true });
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.status(200).json({ success: true, user: publicUser(user) });
  } catch (err) { next(err); }
}

// ── POST /api/auth/profile-photo ──────────────────────────────────────────────
export async function uploadProfilePhoto(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No image file provided' });
      return;
    }

    // Upload buffer directly to Cloudinary
    const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'neighbourly/profiles', resource_type: 'image' },
          (err, result) => {
            if (err || !result) return reject(err ?? new Error('Upload failed'));
            resolve({ secure_url: result.secure_url, public_id: result.public_id });
          },
        );
        stream.end(req.file!.buffer);
      },
    );

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { profilePhoto: uploadResult.secure_url } },
      { new: true },
    );
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }

    res.status(200).json({
      success: true,
      profilePhoto: uploadResult.secure_url,
      user: publicUser(user),
    });
  } catch (err) { next(err); }
}

// ── POST /api/upload/item-image (used by item creation routes later) ──────────
export async function uploadItemImage(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No image file provided' });
      return;
    }

    const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'neighbourly/items', resource_type: 'image' },
          (err, result) => {
            if (err || !result) return reject(err ?? new Error('Upload failed'));
            resolve({ secure_url: result.secure_url, public_id: result.public_id });
          },
        );
        stream.end(req.file!.buffer);
      },
    );

    res.status(200).json({
      success: true,
      url:      uploadResult.secure_url,
      publicId: uploadResult.public_id,
    });
  } catch (err) { next(err); }
}
