import type { Product, User, Watchlist, UserSettings } from "@shared/schema";

export interface SellerSettings {
  latitude: string | null;
  longitude: string | null;
  locationVisible: boolean | null;
}

export type ProductWithSellerSettings = Product & { 
  seller: User; 
  sellerSettings?: SellerSettings | null;
};

export interface FollowStats {
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}

export interface OnlineStatus {
  text: string;
  isActive: boolean;
}

export interface ProductViewProps {
  productId: string;
}

export interface ProductImageGalleryProps {
  images: string[];
  title: string;
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export interface ProductInfoProps {
  product: ProductWithSellerSettings;
  isOnSale: boolean;
  price: number;
  originalPrice: number | null;
  discountPercent: number;
  distanceDisplay: string | null;
  isInWishlist: boolean;
  isOwner: boolean;
  showCopied: boolean;
  onShare: () => void;
  onWishlistToggle: () => void;
  isWishlistPending: boolean;
}

export interface SellerInfoProps {
  product: ProductWithSellerSettings;
  isOwner: boolean;
  isAuthenticated: boolean;
  followStats?: FollowStats;
  onFollow: () => void;
  onUnfollow: () => void;
  isFollowPending: boolean;
  onNavigateToProfile: () => void;
}

export interface ProductActionsProps {
  product: ProductWithSellerSettings;
  isOwner: boolean;
  isAuthenticated: boolean;
  quantity: number;
  isInCart: boolean;
  cartItemQuantity: number;
  isAddingToCart: boolean;
  onIncrementQuantity: () => void;
  onDecrementQuantity: () => void;
  onAddToCart: () => void;
  onStartChat: () => void;
  onEditProduct: () => void;
  onViewCart: () => void;
}
