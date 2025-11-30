import { User, CreditCard, LifeBuoy, AlertTriangle, Shield, Wrench, HelpCircle } from "lucide-react";
import type { FAQSection, QuickLink } from "./types";

export const faqData: FAQSection[] = [
  {
    category: "Account",
    icon: User,
    questions: [
      {
        question: "How do I verify my account?",
        answer: "VERIFICATION_BUTTON",
        hasButton: true,
      },
      {
        question: "Can I change my role from buyer to seller?",
        answer: "Yes! You can update your role in your profile settings. Choose 'Both' to buy and sell items on the marketplace, or switch between buyer and seller as needed."
      },
      {
        question: "How do I reset my password?",
        answer: "Click on 'Forgot Password' on the login page, enter your email address, and follow the instructions sent to your email to reset your password."
      },
      {
        question: "What is the Verified Student badge?",
        answer: "The Verified Student badge appears on profiles that have completed identity verification. This builds trust with other users and helps prevent scams on the platform."
      },
      {
        question: "How do I update my profile picture?",
        answer: "Go to your Profile page and click the camera icon on your avatar. You can upload any image (up to 5MB). The new photo will be visible to other users immediately."
      }
    ]
  },
  {
    category: "Payment & Wallet",
    icon: CreditCard,
    questions: [
      {
        question: "How do I add money to my wallet?",
        answer: "Go to the Wallet page, enter the amount you want to deposit (minimum 100 NGN), and complete the payment via bank transfer, card, or USSD. The funds will be credited once the payment is confirmed."
      },
      {
        question: "How do I withdraw money from my wallet?",
        answer: "Navigate to the Wallet page, click on the Withdraw tab, enter your bank details (bank name, account number, account name) and the amount you wish to withdraw. Minimum withdrawal is 500 NGN. Withdrawals are usually processed within 24 hours."
      },
      {
        question: "What is escrow and how does it work?",
        answer: "Escrow holds payment securely until the buyer confirms receipt of the item. When you make a purchase, the money is held safely. Once you confirm you've received the item, the payment is released to the seller. This protects both parties."
      },
      {
        question: "What are the platform fees?",
        answer: "We charge a small fee (3-6%) on successful transactions to maintain the platform and provide security features. The exact fee is shown before you confirm any transaction."
      },
      {
        question: "How do I track my transactions?",
        answer: "All your transactions (deposits, withdrawals, purchases, sales, and rewards) are displayed in your Wallet page under the transaction history section. You can see the amount, type, and date of each transaction."
      }
    ]
  },
  {
    category: "Buying & Selling",
    icon: LifeBuoy,
    questions: [
      {
        question: "How do I post an item for sale?",
        answer: "If you're a seller, go to My Ads page and click 'Post New Ad'. Add photos (up to 5), title, description, price, and select a category. Your listing will be live immediately after posting."
      },
      {
        question: "How do I boost my listing?",
        answer: "Go to My Ads, find your listing, and click 'Boost'. Choose a duration (1-168 hours) and pay with your wallet balance. Boosted items appear at the top of search results and get more visibility."
      },
      {
        question: "What should I do if I receive a defective item?",
        answer: "If you're using escrow, don't confirm receipt yet. Contact the seller first through the messaging feature to try to resolve the issue. If no resolution is reached, you can open a dispute from your transaction details."
      },
      {
        question: "Can I negotiate prices?",
        answer: "Yes! Use the messaging feature to chat with sellers and negotiate prices. Many sellers are open to reasonable offers. Click the 'Message' button on any listing to start a conversation."
      },
      {
        question: "How do I save items to buy later?",
        answer: "Click the heart icon on any product to add it to your watchlist. You can view all your saved items in the Watchlist section accessible from the home page."
      }
    ]
  },
  {
    category: "Safety & Reporting",
    icon: AlertTriangle,
    questions: [
      {
        question: "How do I report a scammer?",
        answer: "Click the 'Report' button on their profile or listing. Provide as much detail as possible including screenshots. You can attach images when submitting a support ticket. Our team reviews all reports within 24 hours."
      },
      {
        question: "What happens when I report someone?",
        answer: "We investigate all reports thoroughly. If a violation is confirmed, the user may receive a warning, suspension, or permanent ban depending on the severity. You'll be notified of the outcome."
      },
      {
        question: "How can I stay safe when meeting sellers?",
        answer: "Always meet in public campus areas during daytime. Bring a friend if possible. Use escrow for valuable items to ensure secure payment. Never share personal financial information like bank passwords."
      },
      {
        question: "What should I do if someone asks me to pay outside the platform?",
        answer: "Never pay outside the platform! This is a common scam tactic. Always use our secure payment system for your protection. Report any user who asks you to pay outside the platform."
      },
      {
        question: "How do I block a user?",
        answer: "If someone is harassing you, report them using the support ticket system. Select 'Report User/Scam' as the category and provide details about the harassment. Our team will take appropriate action."
      }
    ]
  }
];

export const quickLinks: QuickLink[] = [
  { title: "Verify Your Account", description: "Get verified for trust badges", action: "modal", modal: "verification", icon: Shield },
  { title: "Wallet & Payments", description: "Add funds or withdraw money", action: "navigate", href: "/wallet", icon: CreditCard },
  { title: "Report an Issue", description: "Report scams or violations", action: "tab", tab: "contact", category: "report", icon: AlertTriangle },
  { title: "Technical Help", description: "Fix app or account issues", action: "tab", tab: "contact", category: "technical", icon: Wrench },
];

export function getStatusBadgeVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "open":
      return "destructive";
    case "in_progress":
      return "default";
    case "resolved":
      return "secondary";
    default:
      return "outline";
  }
}

export function getPriorityBadgeVariant(priority: string): "default" | "secondary" | "destructive" | "outline" {
  switch (priority) {
    case "urgent":
      return "destructive";
    case "high":
      return "default";
    case "medium":
      return "secondary";
    default:
      return "outline";
  }
}

export function getCategoryIcon(category: string) {
  switch (category) {
    case "account":
      return User;
    case "payment":
      return CreditCard;
    case "technical":
      return Wrench;
    case "report":
      return AlertTriangle;
    default:
      return HelpCircle;
  }
}
