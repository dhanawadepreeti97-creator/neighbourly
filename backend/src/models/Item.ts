import { Schema, model, Document, Types } from 'mongoose';

export type ItemStatus = 'AVAILABLE' | 'REQUESTED' | 'BORROWED' | 'RETURNED' | 'UNAVAILABLE';
export type ItemCondition = 'Like New' | 'Good' | 'Fair';
export type ItemCategory =
  | 'Tools' | 'Home' | 'Electronics' | 'Books'
  | 'Sports' | 'Outdoor' | 'Gardening' | 'Events';

export interface IItem extends Document {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  title: string;
  description: string;
  category: ItemCategory;
  images: string[];           // Cloudinary URLs
  condition: ItemCondition;
  status: ItemStatus;
  pricePerDay: number | null; // null = free
  lendingDurationDays: number | null;
  // location stored as GeoJSON Point for $nearSphere queries
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
    locality: string;
    city: string;
  };
  // Borrowing state
  currentBorrowerId: Types.ObjectId | null;
  currentRequestId:  Types.ObjectId | null;
  borrowedAt:        Date | null;
  expectedReturnDate: Date | null;
  // Tags / search
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const itemSchema = new Schema<IItem>(
  {
    ownerId:     { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title:       { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category:    {
      type: String,
      enum: ['Tools','Home','Electronics','Books','Sports','Outdoor','Gardening','Events'],
      required: true,
    },
    images:    { type: [String], default: [] },
    condition: { type: String, enum: ['Like New','Good','Fair'], required: true },
    status:    {
      type: String,
      enum: ['AVAILABLE','REQUESTED','BORROWED','RETURNED','UNAVAILABLE'],
      default: 'AVAILABLE',
      index: true,
    },
    pricePerDay:         { type: Number, default: null, min: 0 },
    lendingDurationDays: { type: Number, default: null, min: 1 },
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },   // [lng, lat]
      locality:    { type: String, default: '' },
      city:        { type: String, default: '' },
    },
    currentBorrowerId:  { type: Schema.Types.ObjectId, ref: 'User', default: null },
    currentRequestId:   { type: Schema.Types.ObjectId, ref: 'BorrowRequest', default: null },
    borrowedAt:         { type: Date, default: null },
    expectedReturnDate: { type: Date, default: null },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

// 2dsphere index for geospatial queries
itemSchema.index({ location: '2dsphere' });
itemSchema.index({ ownerId: 1, status: 1 });
itemSchema.index({ category: 1, status: 1 });

export const Item = model<IItem>('Item', itemSchema);
