import { Schema, model, Document, Types } from 'mongoose';

export type NotifType =
  | 'REQUEST_RECEIVED'
  | 'REQUEST_ACCEPTED'
  | 'REQUEST_DECLINED'
  | 'ITEM_RETURNED'
  | 'NEW_MESSAGE'
  | 'ITEM_AVAILABLE';

export interface INotification extends Document {
  _id: Types.ObjectId;
  userId:    Types.ObjectId;   // recipient
  type:      NotifType;
  title:     string;
  body:      string;
  read:      boolean;
  link:      string;           // frontend route to navigate to
  refId:     Types.ObjectId | null; // itemId / requestId / conversationId
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type:   {
      type: String,
      enum: ['REQUEST_RECEIVED','REQUEST_ACCEPTED','REQUEST_DECLINED',
             'ITEM_RETURNED','NEW_MESSAGE','ITEM_AVAILABLE'],
      required: true,
    },
    title:  { type: String, required: true },
    body:   { type: String, default: '' },
    read:   { type: Boolean, default: false, index: true },
    link:   { type: String, default: '' },
    refId:  { type: Schema.Types.ObjectId, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export const Notification = model<INotification>('Notification', notificationSchema);
