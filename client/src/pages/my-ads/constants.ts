import type { BoostOption } from "./types";

export const AD_TABS = ["all", "active", "sold", "pending", "boosted"] as const;

export const BOOST_OPTIONS: BoostOption[] = [
  {
    type: "boost",
    duration: 24,
    amount: "500",
    label: "Basic Boost",
    description: "24 hours visibility boost",
  },
  {
    type: "featured",
    duration: 168,
    amount: "2000",
    label: "Premium Boost",
    description: "7 days visibility + featured badge",
  },
  {
    type: "featured",
    duration: 720,
    amount: "5000",
    label: "Super Boost",
    description: "30 days + homepage spotlight",
    highlight: true,
  },
];
