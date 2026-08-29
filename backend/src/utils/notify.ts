import { Notification, NotifType } from '../models/Notification';
import type { Types } from 'mongoose';

interface NotifyPayload {
  userId: Types.ObjectId | string;
  type:   NotifType;
  title:  string;
  body:   string;
  link:   string;
  refId?: Types.ObjectId | string | null;
}

/**
 * Create a persisted notification and optionally emit it via Socket.IO.
 * `io` is optional so the helper works even before Socket.IO is attached.
 */
export async function notify(
  payload: NotifyPayload,
  io?: import('socket.io').Server,
): Promise<void> {
  try {
    const n = await Notification.create({
      userId: payload.userId,
      type:   payload.type,
      title:  payload.title,
      body:   payload.body,
      link:   payload.link,
      refId:  payload.refId ?? null,
    });

    // Push to the recipient's socket room if they are online
    if (io) {
      io.to(String(payload.userId)).emit('notification', {
        id:        String(n._id),
        type:      n.type,
        title:     n.title,
        body:      n.body,
        link:      n.link,
        read:      false,
        createdAt: n.createdAt.toISOString(),
      });
    }
  } catch (err) {
    // Non-fatal — log and continue
    console.error('[notify] Failed to create notification:', err);
  }
}
