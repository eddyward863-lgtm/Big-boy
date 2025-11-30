import { DRAFTS_STORAGE_KEY } from "../constants";
import type { Draft } from "../types";

export function getDrafts(): Draft[] {
  try {
    const drafts = localStorage.getItem(DRAFTS_STORAGE_KEY);
    return drafts ? JSON.parse(drafts) : [];
  } catch {
    return [];
  }
}

export function saveDraftToStorage(content: string): void {
  const drafts = getDrafts();
  const newDraft: Draft = {
    id: Date.now().toString(),
    content,
    createdAt: new Date().toISOString(),
  };
  drafts.unshift(newDraft);
  localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts.slice(0, 10)));
}

export function deleteDraftFromStorage(id: string): void {
  const drafts = getDrafts().filter(d => d.id !== id);
  localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
}

export function formatEngagement(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return count.toString();
}

export function getInitials(firstName?: string | null, lastName?: string | null): string {
  return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "U";
}

export function getUsername(author: { username?: string | null; firstName?: string | null; lastName?: string | null }): string {
  if (author?.username) return author.username;
  const firstName = author?.firstName?.toLowerCase() || '';
  const lastName = author?.lastName?.toLowerCase() || '';
  return `${firstName}${lastName}`.replace(/\s+/g, '') || 'user';
}

export function isEKSUPlugAccount(author: { isSystemAccount?: boolean | null; systemAccountType?: string | null }): boolean {
  return author?.isSystemAccount === true && author?.systemAccountType === 'eksuplug';
}
