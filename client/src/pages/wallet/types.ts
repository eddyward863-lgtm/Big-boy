import type { Wallet, Transaction } from "@shared/schema";

export interface TestCard {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  pin: string;
  otp: string;
  description: string;
}

export interface SquadStatus {
  configured: boolean;
  mode: 'sandbox' | 'live' | 'unknown';
  testCards?: {
    success: TestCard;
    declined: TestCard;
    insufficientFunds: TestCard;
  } | null;
  message: string;
}

export interface Bank {
  name: string;
  code: string;
}

export interface VerifiedAccount {
  accountNumber: string;
  accountName: string;
  bankCode: string;
}

export interface WithdrawData {
  amount: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  bankCode: string;
}

export type { Wallet, Transaction };
