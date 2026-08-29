import type { Resource, User, Review } from '@/types';
import { resources, users, reviews } from '@/data/mockData';

export function getResourceById(id: string): Resource | undefined {
  return resources.find((r) => r.id === id);
}

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}

export function getReviewsForResource(resourceId: string): Review[] {
  return reviews.filter((r) => r.resourceId === resourceId);
}

export function getResourcesByOwner(ownerId: string): Resource[] {
  return resources.filter((r) => r.ownerId === ownerId);
}

export function formatPrice(pricePerDay: number | null): string {
  if (pricePerDay === null) return 'Free to borrow';
  return `₹${pricePerDay}/day`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m away`;
  return `${(meters / 1000).toFixed(1)}km away`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}
