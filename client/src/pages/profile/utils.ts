import { format } from "date-fns";
import type { User } from "@shared/schema";

export function formatCount(count: number): string {
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return count.toString();
}

export function formatJoinDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  return format(d, "MMMM yyyy");
}

export function isEKSUPlugAccount(user: User | null | undefined): boolean {
  return user?.isSystemAccount === true && user?.systemAccountType === 'eksuplug';
}

export function getUserInitials(user: User | null | undefined): string {
  if (!user) return "U";
  if (user.firstName && user.lastName) {
    return `${user.firstName[0]}${user.lastName[0]}`;
  }
  return user.email?.[0] || "U";
}

export function getFullName(user: User | null | undefined, isOfficialEKSUPlug: boolean): string {
  if (isOfficialEKSUPlug) {
    return "Eksu Market Plug";
  }
  if (!user) return "User";
  if (user.firstName && user.lastName) {
    return `${user.firstName} ${user.lastName}`;
  }
  return user.firstName || "User";
}

export function getUsername(user: User | null | undefined): string {
  if (!user) return "user";
  return user.username || user.email?.split("@")[0] || "user";
}

export function getShortId(userId: string | undefined): string {
  return userId?.slice(0, 8).toUpperCase() || "00000000";
}
