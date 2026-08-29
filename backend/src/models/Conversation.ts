import { Schema, model, Document, Types } from 'mongoose';

export interface IConversation extends Document {
  _id: Types.ObjectId;
  participants: Types.ObjectId[];
  itemId:       Types.ObjectId | null;
  requestId:    Types.ObjectId | null;
  lastMessage:  string;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    participants:  [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    itemId:        { type: Schema.Types.ObjectId, ref: 'Item',         default: null },
    requestId:     { type: Schema.Types.ObjectId, ref: 'BorrowRequest', default: null },
    lastMessage:   { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

conversationSchema.index({ participants: 1 });
conversationSchema.index({ lastMessageAt: -1 });

export const Conversation = model<IConversation>('Conversation', conversationSchema);
