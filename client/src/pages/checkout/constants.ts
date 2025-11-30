export const PLATFORM_FEE_RATE = 0.035;

export const SQUAD_FEE_RATE = 0.01;

export const MAX_SQUAD_FEE = 1000;

export const DELIVERY_METHODS = {
  campus_meetup: {
    id: "campus_meetup",
    label: "Campus Meetup",
    description: "Meet the seller at a convenient location on campus",
    icon: "Users",
  },
  pickup: {
    id: "pickup",
    label: "Pickup from Seller",
    description: "Pick up the item from the seller's location",
    icon: "MapPin",
  },
  seller_delivery: {
    id: "seller_delivery",
    label: "Delivery to Me",
    description: "Seller delivers to your specified location",
    icon: "Truck",
  },
} as const;

export const PAYMENT_METHODS = {
  wallet: {
    id: "wallet",
    label: "Pay with Wallet",
    description: "Pay instantly from your wallet balance",
    icon: "Wallet",
    badgeText: null,
    highlighted: false,
  },
  squad: {
    id: "squad",
    label: "Pay with Squad/GTCO",
    description: "Bank Transfer - Instant settlement (T+0)",
    subDescription: "Funds arrive immediately. Fastest option for order confirmation.",
    icon: "CreditCard",
    badgeText: "Instant",
    highlighted: true,
  },
  squad_card: {
    id: "squad_card",
    label: "Credit/Debit Card",
    description: "Standard settlement (T+1 to T+3). Order processes after payment clears.",
    icon: "CreditCard",
    badgeText: "1-3 Business Days",
    highlighted: false,
  },
  squad_ussd: {
    id: "squad_ussd",
    label: "USSD",
    description: "Pay using your bank's USSD code. Standard settlement timing.",
    icon: "CreditCard",
    badgeText: "1-2 Business Days",
    highlighted: false,
  },
} as const;
