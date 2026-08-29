import { Schema, model, Document, Types } from 'mongoose';
import bcrypt from 'bcryptjs';

// ── Embedded sub-types ────────────────────────────────────────────────────────

export interface ILocation {
  latitude:    number | null;
  longitude:   number | null;
  city:        string;
  locality:    string;
  lastUpdated: Date | null;
}

// ── Main interface ────────────────────────────────────────────────────────────

export interface IUser extends Document {
  _id:          Types.ObjectId;
  name:         string;
  email:        string;
  password:     string;           // bcrypt hash — select: false
  phone:        string;
  role:         'user' | 'admin';
  profilePhoto: string;           // Cloudinary URL
  neighborhood: string;           // human-readable area (from signup form)
  location:     ILocation;
  rating:       number;
  itemsShared:  number;
  successfulExchanges: number;
  verified:     boolean;
  createdAt:    Date;
  updatedAt:    Date;
  comparePassword(candidate: string): Promise<boolean>;
}

// ── Schema ────────────────────────────────────────────────────────────────────

const locationSchema = new Schema<ILocation>(
  {
    latitude:    { type: Number, default: null },
    longitude:   { type: Number, default: null },
    city:        { type: String, default: '' },
    locality:    { type: String, default: '' },
    lastUpdated: { type: Date,   default: null },
  },
  { _id: false },
);

const userSchema = new Schema<IUser>(
  {
    name:         { type: String, required: true, trim: true, maxlength: 100 },
    email:        {
      type: String, required: true, unique: true,
      lowercase: true, trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    password:     { type: String, required: true, minlength: 6, select: false },
    phone:        { type: String, default: '', trim: true },
    role:         { type: String, enum: ['user', 'admin'], default: 'user' },
    profilePhoto: { type: String, default: '' },  // Cloudinary URL
    neighborhood: { type: String, default: '', trim: true },
    location:     { type: locationSchema, default: () => ({}) },
    rating:       { type: Number, default: 0, min: 0, max: 5 },
    itemsShared:  { type: Number, default: 0 },
    successfulExchanges: { type: Number, default: 0 },
    verified:     { type: Boolean, default: false },
  },
  { timestamps: true },
);

// ── Indexes ───────────────────────────────────────────────────────────────────
// email uniqueness is already enforced by { unique: true } in the schema field definition
userSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

// ── Pre-save hook — hash password when modified ───────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt   = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Instance method ───────────────────────────────────────────────────────────
userSchema.methods.comparePassword = function (candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password as string);
};

export const User = model<IUser>('User', userSchema);
