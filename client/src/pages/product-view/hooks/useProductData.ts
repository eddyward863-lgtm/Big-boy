import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { getDistanceDisplay } from "@/lib/distance";
import type { Watchlist, UserSettings } from "@shared/schema";
import type { ProductWithSellerSettings, FollowStats } from "../types";

type ProductResponse = ProductWithSellerSettings & {
  followStats?: FollowStats;
};

export function useProductData(productId: string) {
  const { user, isAuthenticated } = useAuth();
  const { addToCart, isAddingToCart, cartItems } = useCart();
  const { toast } = useToast();

  const { data: productData, isLoading } = useQuery<ProductResponse>({
    queryKey: ["/api/products", productId],
  });

  const product = productData ? { ...productData } : undefined;
  const followStatsFromProduct = productData?.followStats;

  const { data: wishlistItems = [] } = useQuery<Watchlist[]>({
    queryKey: ["/api/watchlist"],
    enabled: isAuthenticated,
  });

  const { data: userSettings } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
    enabled: isAuthenticated,
  });

  const followStats = followStatsFromProduct;

  const distanceDisplay = isAuthenticated && 
    (userSettings as any)?.locationVisible && 
    product?.sellerSettings?.locationVisible
      ? getDistanceDisplay(
          (userSettings as any)?.latitude,
          (userSettings as any)?.longitude,
          product.sellerSettings.latitude,
          product.sellerSettings.longitude
        )
      : null;

  const isInWishlist = wishlistItems.some(item => item.productId === productId);
  const isInCart = cartItems.some(item => item.productId === productId);
  const cartItem = cartItems.find(item => item.productId === productId);
  const isOwner = user?.id === product?.sellerId;

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!isAuthenticated) {
        window.location.href = "/api/login";
        return;
      }
      return await apiRequest("POST", `/api/users/${product?.sellerId}/follow`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", product?.sellerId, "follow-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", product?.sellerId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      toast({
        title: "Followed",
        description: "You are now following this seller",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to follow seller",
        variant: "destructive",
      });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/users/${product?.sellerId}/follow`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", product?.sellerId, "follow-stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", product?.sellerId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed"] });
      toast({
        title: "Unfollowed",
        description: "You have unfollowed this seller",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to unfollow seller",
        variant: "destructive",
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/watchlist", { productId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist/full"] });
      toast({
        title: "Added to Wishlist",
        description: "Item has been added to your wishlist",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add to wishlist",
        variant: "destructive",
      });
    },
  });

  const removeFromWishlistMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/watchlist/${productId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/watchlist"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist/full"] });
      toast({
        title: "Removed from Wishlist",
        description: "Item has been removed from your wishlist",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove from wishlist",
        variant: "destructive",
      });
    },
  });

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to add items to your wishlist",
        variant: "destructive",
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };

  const handleAddToCart = async (quantity: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to add items to your cart",
        variant: "destructive",
      });
      return;
    }

    try {
      await addToCart({ productId, quantity });
      toast({
        title: "Added to Cart",
        description: `${quantity} item${quantity > 1 ? 's' : ''} added to your cart`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to add to cart",
        variant: "destructive",
      });
    }
  };

  return {
    product,
    isLoading,
    user,
    isAuthenticated,
    isOwner,
    distanceDisplay,
    isInWishlist,
    isInCart,
    cartItem,
    followStats,
    followMutation,
    unfollowMutation,
    addToWishlistMutation,
    removeFromWishlistMutation,
    handleWishlistToggle,
    handleAddToCart,
    addToCart,
    isAddingToCart,
  };
}
