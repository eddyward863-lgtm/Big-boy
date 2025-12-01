import { 
  PlusCircle, 
  Wallet, 
  AlertTriangle, 
  Shield, 
  Gamepad2, 
  HelpCircle,
  Home,
  User,
  ShoppingBag,
  Package,
  MessageSquare,
  MapPin
} from "lucide-react";
import type { QuickAction, NavigateAction, Message, SuggestionChip, QuickNavAction } from "./types";

export const QUICK_ACTIONS: QuickAction[] = [
  { label: "How to sell?", message: "How do I sell items on this app?", icon: PlusCircle, navigateTo: "/my-ads" },
  { label: "My balance", message: "I want to check my wallet balance", icon: Wallet, navigateTo: "/wallet" },
  { label: "Report scam", message: "I need to report a scammer", icon: AlertTriangle, navigateTo: "/support" },
  { label: "Escrow?", message: "How does escrow work?", icon: Shield },
  { label: "Games", message: "Tell me about the games I can play", icon: Gamepad2, navigateTo: "/games" },
];

export const NAVIGATE_ACTIONS: NavigateAction[] = [
  { label: "Home", path: "/", icon: Home },
  { label: "Wallet", path: "/wallet", icon: Wallet },
  { label: "Games", path: "/games", icon: Gamepad2 },
  { label: "Profile", path: "/profile", icon: User },
  { label: "My Ads", path: "/my-ads", icon: PlusCircle },
  { label: "Support", path: "/support", icon: HelpCircle },
];

export const QUICK_NAV_ACTIONS: QuickNavAction[] = [
  { label: "Browse Products", path: "/the-plug", icon: ShoppingBag },
  { label: "My Orders", path: "/orders", icon: Package },
  { label: "Contact Seller", path: "/messages", icon: MessageSquare, contextAware: true },
  { label: "Track Order", path: "/orders", icon: MapPin, contextAware: true },
];

export const SUGGESTION_CHIPS: SuggestionChip[] = [
  { label: "How do I pay?", message: "How do I pay for items?" },
  { label: "Is this safe?", message: "Is it safe to buy on this platform?" },
  { label: "Get verified", message: "How do I get verified as a student?" },
  { label: "Refund policy", message: "What is the refund policy?" },
  { label: "Best deals", message: "Show me the best deals today" },
  { label: "Trending items", message: "What items are trending right now?" },
];

export const CONTEXT_SUGGESTION_CHIPS: Record<string, SuggestionChip[]> = {
  "/": [
    { label: "Find products", message: "Help me find products" },
    { label: "New arrivals", message: "Show me new arrivals" },
    { label: "Flash sales", message: "Are there any flash sales?" },
  ],
  "/wallet": [
    { label: "Add money", message: "How do I add money to my wallet?" },
    { label: "Withdraw", message: "How do I withdraw my funds?" },
    { label: "Transaction history", message: "Show my transaction history" },
  ],
  "/games": [
    { label: "How to play Ludo?", message: "How do I play Ludo?" },
    { label: "Win rewards", message: "How do I win rewards from games?" },
    { label: "Game rules", message: "What are the game rules?" },
  ],
  "/orders": [
    { label: "Track my order", message: "How do I track my order?" },
    { label: "Order status", message: "What is the status of my orders?" },
    { label: "Dispute order", message: "How do I dispute an order?" },
  ],
  "/messages": [
    { label: "Report user", message: "How do I report a suspicious user?" },
    { label: "Block someone", message: "How do I block someone?" },
    { label: "Stay safe", message: "Tips to stay safe when chatting" },
  ],
};

export const CONTEXT_MESSAGES: Record<string, string> = {
  "/": "I see you're browsing products! I can help you find items, understand categories, or get the best deals. What are you looking for?",
  "/games": "Ready to play? We have Ludo, Word Battle, and Trivia games! You can play for fun or stake money to win. Want to know how any game works?",
  "/wallet": "Looking at your wallet? I can help with deposits, withdrawals, or explain how escrow works. What do you need?",
  "/profile": "Need to update your profile or get verified? I can guide you through student verification or NIN verification for higher trust scores.",
  "/messages": "Chatting with sellers or buyers? Remember to keep all negotiations in-app and ALWAYS use escrow for payments!",
  "/my-ads": "Managing your listings? I can help you boost products, edit listings, or create new ones. What would you like to do?",
  "/referrals": "Want to earn money by referring friends? Share your unique code and get N500 for each verified signup plus 2% of their trading fees!",
  "/support": "Need help? You can submit a support ticket here. For scam reports, I recommend selecting the Scam Report category for faster response.",
  "/seller/dashboard": "Checking your seller stats? I can help you understand your analytics, manage orders, or boost slow-moving products.",
  "/admin": "Admin panel access! You can manage users, products, announcements, and handle disputes from here.",
  "/the-plug": "Welcome to The Plug! This is where you can find exclusive deals and connect with verified sellers.",
  "/checkout": "Ready to complete your purchase? I can help you with payment options and escrow protection.",
  "/notifications": "Check your latest updates! I can help you understand any notifications you've received.",
  "/announcements": "Stay informed with the latest campus announcements and updates!",
};

export const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/games": "Games",
  "/wallet": "Wallet",
  "/profile": "Profile",
  "/messages": "Messages",
  "/my-ads": "My Ads",
  "/referrals": "Referrals",
  "/support": "Support",
  "/seller/dashboard": "Seller Dashboard",
  "/admin": "Admin",
  "/notifications": "Notifications",
  "/announcements": "Announcements",
  "/the-plug": "The Plug",
  "/checkout": "Checkout",
  "/wishlist": "Wishlist",
  "/vtu": "VTU Services",
  "/settings": "Settings",
  "/legal": "Legal",
  "/kyc": "KYC Verification",
  "/stories": "Stories",
  "/confessions": "Confessions",
  "/communities": "Communities",
};

export const NOTIFICATION_SOUND = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleQcAQMC2qaSfkX1pUUQ0JyclKC45UVCKL0ptnLPS3My0mH5xZ19WUk5KPz84NjUzMTAwLy4sKyopJyYlJCMhIB4eHRsaGhkYFxYVFBQTEhEREA8ODg0NDAsLCgoJCQgIBwcGBgUFBQQEBAMDAwICAgIBAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACQgGRQQDA0KBwUDAQECAgMFBggKDA4REhQYGx0gIycqLC4wMzU3OT0/QUNGSU1QVFhbX2NnamtvdHl+goeLj5OYnKCkqK2xtbnBxszT2d/l7PL4/wCBhYqFbA==";

export const INITIAL_MESSAGE_CONTENT = "Hey! I'm your campus marketplace assistant. I sabi everything about buying, selling, wallet, games, and staying safe from scams. How I fit help you today? Tap any quick action below or ask me anything!";

export function generateMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function createInitialMessage(): Message {
  return {
    id: generateMessageId(),
    role: "assistant",
    content: INITIAL_MESSAGE_CONTENT,
  };
}

export function getPageName(path: string): string {
  if (path.startsWith("/products/")) return "Product Detail";
  if (path.startsWith("/profile/")) return "Profile";
  if (path.startsWith("/messages/")) return "Messages";
  if (path.startsWith("/chat/")) return "Chat";
  
  return PAGE_NAMES[path] || "App";
}

export function formatMessage(content: string): string {
  let formatted = content;
  formatted = formatted.replace(/\*\*\*/g, '');
  formatted = formatted.replace(/\*\*/g, '');
  formatted = formatted.replace(/\*/g, '');
  formatted = formatted.replace(/_{2,}/g, '');
  formatted = formatted.replace(/`{1,3}/g, '');
  formatted = formatted.replace(/^#+\s/gm, '');
  return formatted.trim();
}
