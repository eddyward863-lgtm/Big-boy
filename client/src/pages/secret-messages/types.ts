import type { SecretMessageLink, SecretMessage } from "@shared/schema";

export type SecretMessageWithLink = SecretMessage & { link: SecretMessageLink };

export interface DeleteTarget {
  type: 'link' | 'message';
  id: string;
}

export interface CreateLinkFormData {
  prompt: string;
}

export interface UnreadCountResponse {
  count: number;
}
