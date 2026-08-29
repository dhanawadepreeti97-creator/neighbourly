import { Response, NextFunction } from 'express';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { isDBConnected } from '../config/db';
import type { AuthRequest } from '../middleware/authenticate';

function dbGuard(res: Response): boolean {
  if (!isDBConnected()) {
    res.status(503).json({ success: false, message: 'Database unavailable' });
    return false;
  }
  return true;
}

// ── GET /api/chat/conversations ───────────────────────────────────────────────
export async function getConversations(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const convos = await Conversation.find({ participants: req.userId })
      .sort({ lastMessageAt: -1 })
      .populate('participants', 'name profilePhoto')
      .populate('itemId', 'title images');

    // Attach unread count per conversation
    const result = await Promise.all(
      convos.map(async (c) => {
        const unread = await Message.countDocuments({
          conversationId: c._id,
          receiverId: req.userId,
          read: false,
        });
        return { ...c.toObject(), unreadCount: unread };
      }),
    );

    res.status(200).json({ success: true, conversations: result });
  } catch (err) { next(err); }
}

// ── POST /api/chat/conversations ──────────────────────────────────────────────
export async function getOrCreateConversation(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { otherUserId, itemId, requestId } = req.body as {
      otherUserId?: string; itemId?: string; requestId?: string;
    };

    if (!otherUserId) {
      res.status(400).json({ success: false, message: 'otherUserId is required' }); return;
    }
    if (otherUserId === req.userId) {
      res.status(400).json({ success: false, message: 'Cannot start a conversation with yourself' }); return;
    }

    // Find existing conversation between these two users for this item
    let convo = await Conversation.findOne({
      participants: { $all: [req.userId, otherUserId] },
      ...(itemId ? { itemId } : {}),
    });

    if (!convo) {
      convo = await Conversation.create({
        participants: [req.userId, otherUserId],
        itemId:    itemId    ?? null,
        requestId: requestId ?? null,
      });
    }

    await convo.populate('participants', 'name profilePhoto');
    await convo.populate('itemId', 'title images');

    res.status(200).json({ success: true, conversation: convo });
  } catch (err) { next(err); }
}

// ── GET /api/chat/conversations/:id/messages ──────────────────────────────────
export async function getMessages(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const convo = await Conversation.findById(req.params.id);
    if (!convo) { res.status(404).json({ success: false, message: 'Conversation not found' }); return; }

    const isParticipant = convo.participants.some(p => String(p) === req.userId);
    if (!isParticipant) { res.status(403).json({ success: false, message: 'Not a participant' }); return; }

    const messages = await Message.find({ conversationId: req.params.id })
      .sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { conversationId: req.params.id, receiverId: req.userId, read: false },
      { read: true },
    );

    res.status(200).json({ success: true, messages });
  } catch (err) { next(err); }
}

// ── POST /api/chat/conversations/:id/messages ─────────────────────────────────
export async function sendMessage(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const { text } = req.body as { text?: string };
    if (!text?.trim()) {
      res.status(400).json({ success: false, message: 'Message text is required' }); return;
    }

    const convo = await Conversation.findById(req.params.id);
    if (!convo) { res.status(404).json({ success: false, message: 'Conversation not found' }); return; }

    const isParticipant = convo.participants.some(p => String(p) === req.userId);
    if (!isParticipant) { res.status(403).json({ success: false, message: 'Not a participant' }); return; }

    const receiverId = convo.participants.find(p => String(p) !== req.userId);
    if (!receiverId) { res.status(400).json({ success: false, message: 'Cannot find receiver' }); return; }

    const message = await Message.create({
      conversationId: convo._id,
      senderId:   req.userId,
      receiverId: String(receiverId),
      text:       text.trim(),
    });

    // Update conversation summary
    await Conversation.findByIdAndUpdate(convo._id, {
      lastMessage:   text.trim().slice(0, 80),
      lastMessageAt: new Date(),
    });

    // Emit via Socket.IO to the receiver's room
    const io = (req as unknown as { io?: import('socket.io').Server }).io;
    if (io) {
      io.to(String(receiverId)).emit('new_message', {
        conversationId: String(convo._id),
        message: {
          id:             String(message._id),
          conversationId: String(convo._id),
          senderId:       req.userId,
          receiverId:     String(receiverId),
          text:           message.text,
          read:           false,
          createdAt:      message.createdAt.toISOString(),
        },
      });
    }

    res.status(201).json({ success: true, message });
  } catch (err) { next(err); }
}

// ── GET /api/chat/unread-count ────────────────────────────────────────────────
export async function getUnreadCount(
  req: AuthRequest, res: Response, next: NextFunction,
): Promise<void> {
  if (!dbGuard(res)) return;
  try {
    const count = await Message.countDocuments({ receiverId: req.userId, read: false });
    res.status(200).json({ success: true, count });
  } catch (err) { next(err); }
}
