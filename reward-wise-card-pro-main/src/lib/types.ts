export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export interface CreditCard {
  id: string;
  userId: string;
  cardName: string;
  bankName: string;
  rewardCategory: string;
  cashbackPercent: number;
  maxRewardLimit?: number;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  category: string;
  merchant: string;
  cardUsed: string;
  rewardEarned: number;
  date: string;
}

export interface Budget {
  id: string;
  userId: string;
  category: string;
  monthlyLimit: number;
}

export interface Recommendation {
  card: CreditCard;
  rewardValue: number;
  reason: string;
}

export const CATEGORIES = [
  "Shopping",
  "Travel",
  "Dining",
  "Fuel",
  "Groceries",
  "Online",
  "Entertainment",
] as const;

export type Category = (typeof CATEGORIES)[number];
