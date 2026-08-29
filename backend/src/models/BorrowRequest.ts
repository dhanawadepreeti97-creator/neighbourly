import { Schema, model, Document, Types } from 'mongoose';

export type RequestStatus =
  | 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED';

export interface IBorrowRequest extends Document {
  _id: Types.ObjectId;
  borrowerId: Types.ObjectId;
  ownerId:    Types.ObjectId;
  itemId:     Types.ObjectId;
  message:    string;
  startDate:  Date;
  endDate:    Date;
  status:     RequestStatus;
  declineReason?: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const borrowRequestSchema = new Schema<IBorrowRequest>(
  {
    borrowerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ownerId:    { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemId:     { type: Schema.Types.ObjectId, ref: 'Item', required: true, index: true },
    message:    { type: String, default: '', maxlength: 500 },
    startDate:  { type: Date, required: true },
    endDate:    { type: Date, required: true },
    status:     {
      type: String,
      enum: ['PENDING','ACCEPTED','DECLINED','CANCELLED','COMPLETED'],
      default: 'PENDING',
      index: true,
    },
    declineReason: { type: String, default: '' },
    completedAt:   { type: Date, default: null },
  },
  { timestamps: true },
);

borrowRequestSchema.index({ itemId: 1, status: 1 });
borrowRequestSchema.index({ borrowerId: 1, status: 1 });

export const BorrowRequest = model<IBorrowRequest>('BorrowRequest', borrowRequestSchema);
