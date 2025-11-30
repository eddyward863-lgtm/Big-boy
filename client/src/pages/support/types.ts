import { z } from "zod";
import type { SupportTicket } from "@shared/schema";
import type { LucideIcon } from "lucide-react";

export const ticketFormSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(20, "Please provide more details (minimum 20 characters)"),
  category: z.string().min(1, "Please select a category"),
  priority: z.string().min(1, "Please select a priority level"),
});

export type TicketFormData = z.infer<typeof ticketFormSchema>;

export const verificationFormSchema = z.object({
  phoneNumber: z.string().optional(),
  location: z.string().optional(),
  ninNumber: z.string().optional(),
}).refine(
  (data) => data.phoneNumber || data.location || data.ninNumber,
  { message: "Please provide at least one verification field" }
);

export type VerificationFormData = z.infer<typeof verificationFormSchema>;

export interface QuickLink {
  title: string;
  description: string;
  action: "navigate" | "tab" | "modal";
  href?: string;
  tab?: string;
  category?: string;
  modal?: string;
  icon: LucideIcon;
}

export interface FAQQuestion {
  question: string;
  answer: string;
  hasButton?: boolean;
}

export interface FAQSection {
  category: string;
  icon: LucideIcon;
  questions: FAQQuestion[];
}

export type { SupportTicket };
