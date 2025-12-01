import type { LucideIcon } from "lucide-react";

export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export interface QuickAction {
  label: string;
  message: string;
  icon: LucideIcon;
  navigateTo?: string;
}

export interface NavigateAction {
  label: string;
  path: string;
  icon: LucideIcon;
}

export interface ChatBotState {
  isOpen: boolean;
  messages: Message[];
  input: string;
  isLoading: boolean;
  loadingTime: number;
  showPaymentWarning: boolean;
  soundEnabled: boolean;
  isListening: boolean;
  speechSupported: boolean;
  hasGreetedForPage: string | null;
}

export interface ChatBotActions {
  setIsOpen: (isOpen: boolean) => void;
  sendMessage: (messageText?: string, navigateAfter?: string) => Promise<void>;
  handleKeyPress: (e: React.KeyboardEvent) => void;
  handleQuickAction: (action: QuickAction) => void;
  handleNavigateAction: (path: string, label: string) => void;
  toggleVoiceInput: () => void;
  deleteMessage: (messageId: string) => void;
  clearChat: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setInput: (input: string) => void;
}

export interface SuggestionChip {
  label: string;
  message: string;
}

export interface QuickNavAction {
  label: string;
  path: string;
  icon: LucideIcon;
  contextAware?: boolean;
}
