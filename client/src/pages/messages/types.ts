import type { Message, User, MessageReaction, ArchivedConversation, DisappearingMessageSetting } from "@shared/schema";
import { Heart, ThumbsUp, Laugh, Frown, Angry } from "lucide-react";

export type WebSocketStatus = "connecting" | "connected" | "disconnected" | "error";

export interface ChatThread {
  user: User;
  lastMessage?: Message;
  unreadCount: number;
}

export interface ReactionWithUser extends MessageReaction {
  user: User;
}

export const REACTION_OPTIONS = [
  { id: 'heart', icon: Heart, label: 'Heart' },
  { id: 'thumbs_up', icon: ThumbsUp, label: 'Like' },
  { id: 'laugh', icon: Laugh, label: 'Laugh' },
  { id: 'surprised', icon: Frown, label: 'Surprised' },
  { id: 'sad', icon: Frown, label: 'Sad' },
  { id: 'angry', icon: Angry, label: 'Angry' },
];

export const DISAPPEARING_DURATIONS = [
  { value: "0", label: "Off", seconds: 0 },
  { value: "86400", label: "24 hours", seconds: 86400 },
  { value: "604800", label: "7 days", seconds: 604800 },
  { value: "7776000", label: "90 days", seconds: 7776000 },
];

export const INITIAL_MESSAGE_LIMIT = 50;

export const EMOJI_CATEGORIES = [
  { name: "Smileys", emojis: ["😊", "😂", "🥰", "😍", "🤗", "😎", "🤔", "😅", "😇", "🙂", "😉", "😌"] },
  { name: "Gestures", emojis: ["👍", "👎", "👋", "🙏", "🤝", "✌️", "🤞", "👏", "💪", "🤙", "👌", "✊"] },
  { name: "Hearts", emojis: ["❤️", "💕", "💖", "💗", "💙", "💚", "💛", "🧡", "💜", "🖤", "🤍", "💯"] },
  { name: "Objects", emojis: ["📱", "💻", "📦", "💰", "🎁", "🛒", "🏠", "🚗", "✨", "🔥", "⭐", "🎉"] },
];

export const CLOUDINARY_URL_REGEX = /(https?:\/\/res\.cloudinary\.com\/[^\s]+)/g;
