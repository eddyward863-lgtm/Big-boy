import type { OnlineStatus } from "./types";

export function formatJoinDate(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return "Recently";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) return "This month";
  if (diffDays < 60) return "1 month ago";
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  
  const years = Math.floor(diffDays / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

export function formatOnlineStatus(dateStr: string | Date | null | undefined): OnlineStatus {
  if (!dateStr) return { text: "Offline", isActive: false };
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  
  if (diffMins < 5) return { text: "Active now", isActive: true };
  if (diffMins < 60) return { text: `Active ${diffMins}m ago`, isActive: true };
  if (diffMins < 1440) return { text: `Last seen ${Math.floor(diffMins / 60)}h ago`, isActive: false };
  if (diffMins < 10080) return { text: `Last seen ${Math.floor(diffMins / 1440)}d ago`, isActive: false };
  return { text: "Last seen a while ago", isActive: false };
}

export function formatResponseTime(minutes: number | null | undefined): string {
  if (!minutes || minutes === 0) return "Not available";
  if (minutes < 60) return `Usually responds in ${minutes}m`;
  if (minutes < 1440) return `Usually responds in ${Math.floor(minutes / 60)}h`;
  return `Usually responds in ${Math.floor(minutes / 1440)}d`;
}

export function parseProductPrice(price: string | number): number {
  return typeof price === 'number' ? price : parseFloat(price as string);
}

export function calculateDiscount(price: number, originalPrice: number | null): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getSellerInitials(seller?: { firstName?: string | null; email?: string | null }): string {
  return seller?.firstName?.[0] || seller?.email?.[0] || "S";
}

export function getSellerDisplayName(seller?: { firstName?: string | null; lastName?: string | null }): string {
  if (!seller?.firstName) return "Seller";
  return `${seller.firstName}${seller.lastName ? ` ${seller.lastName}` : ''}`;
}
