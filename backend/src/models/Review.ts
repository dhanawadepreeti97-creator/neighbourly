import { Schema, model, Document, Types } from 'mongoose';

export interface IReview extends Document {
  _id:           Types.ObjectId;
  reviewerId:    Types.ObjectId;   // who left the review
  reviewedUserId: Types.ObjectId;  // who was reviewed
  requestId:     Types.ObjectId;   // the completed BorrowRequest
  itemId:        Types.ObjectId;   // the item involved
  rating:        number;           // 1–5
  comment:       string;
  role:          'borrower' | 'lender'; // role of the reviewer in that transaction
  createdAt:     Date;
  updatedAt:     Date;
}

const reviewSchema = new Schema<IReview>(
  {
    reviewerId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reviewedUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    requestId:      { type: Schema.Types.ObjectId, ref: 'BorrowRequest', required: true },
    itemId:         { type: Schema.Types.ObjectId, ref: 'Item', required: true },
    rating:         { type: Number, required: true, min: 1, max: 5 },
    comment:        { type: String, default: '', maxlength: 500, trim: true },
    role:           { type: String, enum: ['borrower', 'lender'], required: true },
  },
  { timestamps: true },
);

// Prevent duplicate reviews: one reviewer per request per role
reviewSchema.index({ reviewerId: 1, requestId: 1, role: 1 }, { unique: true });
reviewSchema.index({ reviewedUserId: 1 });
reviewSchema.index({ itemId: 1 });

export const Review = model<IReview>('Review', reviewSchema);
