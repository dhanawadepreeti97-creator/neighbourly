// ── Categories / enums ────────────────────────────────────────────────────────
export type Category =
  | 'Tools' | 'Home' | 'Electronics' | 'Books'
  | 'Sports' | 'Outdoor' | 'Gardening' | 'Events';

export type Condition  = 'Like New' | 'Good' | 'Fair';
export type ItemStatus = 'AVAILABLE' | 'REQUESTED' | 'BORROWED' | 'RETURNED' | 'UNAVAILABLE';

// ── User (as returned by API) ─────────────────────────────────────────────────
export interface ApiUser {
  id: string;
  name: string;
  profilePhoto: string;
  neighborhood: string;
  rating: number;
  verified: boolean;
  itemsShared: number;
  successfulExchanges: number;
}

// ── Item (as returned by API) ─────────────────────────────────────────────────
export interface ApiItem {
  id: string;
  ownerId: string;
  owner: ApiUser | null;
  title: string;
  description: string;
  category: Category;
  images: string[];
  condition: Condition;
  status: ItemStatus;
  pricePerDay: number | null;
  lendingDurationDays: number | null;
  location: {
    locality: string;
    city: string;
    coordinates?: [number, number]; // [lng, lat]
  };
  distanceMeters?: number;
  currentBorrowerId: string | null;
  currentRequestId:  string | null;
  borrowedAt:        string | null;
  expectedReturnDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

// ── Borrow Request ────────────────────────────────────────────────────────────
export type RequestStatus =
  | 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'COMPLETED';

export interface ApiRequest {
  id: string;
  borrowerId: string | ApiUser;
  ownerId:    string | ApiUser;
  itemId:     string | ApiItem;
  message:    string;
  startDate:  string;
  endDate:    string;
  status:     RequestStatus;
  declineReason?: string;
  completedAt?:   string;
  createdAt: string;
  updatedAt: string;
}

// ── Chat ──────────────────────────────────────────────────────────────────────
export interface ApiConversation {
  _id: string;
  participants: ApiUser[];
  itemId: ApiItem | null;
  requestId: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ApiMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  text: string;
  read: boolean;
  createdAt: string;
}

// ── Notification (from API) ───────────────────────────────────────────────────
export type NotifType =
  | 'REQUEST_RECEIVED' | 'REQUEST_ACCEPTED' | 'REQUEST_DECLINED'
  | 'ITEM_RETURNED' | 'NEW_MESSAGE' | 'ITEM_AVAILABLE';

export interface ApiNotification {
  _id: string;
  type:  NotifType;
  title: string;
  body:  string;
  read:  boolean;
  link:  string;
  createdAt: string;
}

// ── Legacy mock-data types (still used by mockData.ts / dataService) ──────────
export interface User {
  id: string; name: string; avatar: string; neighborhood: string;
  rating: number; itemsShared: number; successfulExchanges: number;
  joinedDate: string; verified: boolean;
}

export interface Review {
  id: string; resourceId: string; reviewerName: string; reviewerAvatar: string;
  rating: number; comment: string; date: string;
}

export interface Resource {
  id: string; name: string; category: Category; description: string;
  condition: Condition; images: string[]; pricePerDay: number | null;
  availability: 'Available' | 'Borrowed' | 'Reserved';
  distance: number; ownerId: string; tags: string[]; createdAt: string;
}

export type BorrowRequestStatus =
  | 'Pending' | 'Accepted' | 'Declined' | 'Pickup Pending'
  | 'Borrowed' | 'Return Pending' | 'Completed';

export interface BorrowRequest {
  id: string; resourceId: string; resourceName: string; resourceImage: string;
  requesterId: string; requesterName: string; requesterAvatar: string;
  ownerId: string; status: BorrowRequestStatus;
  startDate: string; endDate: string; duration: string; message?: string; createdAt: string;
}

export type NotificationType = 'request' | 'accepted' | 'message' | 'review';
export interface AppNotification {
  id: string; type: NotificationType; title: string; body: string;
  read: boolean; createdAt: string;
}

export interface NeedRequest {
  id: string; what: string; when: string; duration: string;
  description?: string; postedBy: string; createdAt: string;
}

export interface CategoryInfo { name: Category; icon: string; count: number; }
