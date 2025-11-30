import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { SafetyShieldModal } from "@/components/modals/SafetyShieldModal";
import { useProductData, useSellerContact } from "./hooks";
import { 
  ProductImageGallery, 
  ProductInfo, 
  ProductSkeleton, 
  ProductNotFound, 
  SellerInfo, 
  ProductActions 
} from "./components";
import { parseProductPrice, calculateDiscount } from "./utils";

export default function ProductView() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const productId = id || "";

  const {
    product,
    isLoading,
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
    isAddingToCart,
  } = useProductData(productId);

  const {
    showSafetyModal,
    setShowSafetyModal,
    showCopied,
    startChat,
    handleSafetyAcknowledge,
    handleShare,
  } = useSellerContact({
    productId,
    sellerId: product?.sellerId,
    isAuthenticated,
  });

  useEffect(() => {
    setCurrentImageIndex(0);
    setQuantity(1);
  }, [productId]);

  const incrementQuantity = () => setQuantity(q => Math.min(q + 1, 10));
  const decrementQuantity = () => setQuantity(q => Math.max(q - 1, 1));

  const onAddToCart = async () => {
    await handleAddToCart(quantity);
    setQuantity(1);
  };

  if (isLoading) {
    return <ProductSkeleton />;
  }

  if (!product) {
    return <ProductNotFound />;
  }

  const price = parseProductPrice(product.price);
  const originalPriceValue = product.originalPrice;
  const originalPrice = originalPriceValue 
    ? (typeof originalPriceValue === 'number' ? originalPriceValue : parseFloat(originalPriceValue as string) || 0) 
    : null;
  const isOnSale = Boolean(product.isOnSale && originalPrice !== null && originalPrice > price);
  const discountPercent = calculateDiscount(price, originalPrice);
  
  const images = product.images && product.images.length > 0 ? product.images : ["/placeholder-product.png"];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <ProductImageGallery
            images={images}
            title={product.title}
            currentIndex={currentImageIndex}
            onIndexChange={setCurrentImageIndex}
          />

          <div className="space-y-6">
            <ProductInfo
              product={product}
              isOnSale={isOnSale}
              price={price}
              originalPrice={originalPrice}
              discountPercent={discountPercent}
              distanceDisplay={distanceDisplay}
              isInWishlist={isInWishlist}
              isOwner={isOwner}
              showCopied={showCopied}
              onShare={handleShare}
              onWishlistToggle={handleWishlistToggle}
              isWishlistPending={addToWishlistMutation.isPending || removeFromWishlistMutation.isPending}
            />

            <SellerInfo
              product={product}
              isOwner={isOwner}
              isAuthenticated={isAuthenticated}
              followStats={followStats}
              onFollow={() => followMutation.mutate()}
              onUnfollow={() => unfollowMutation.mutate()}
              isFollowPending={followMutation.isPending || unfollowMutation.isPending}
              onNavigateToProfile={() => setLocation(`/profile/${product.sellerId}`)}
            />

            <ProductActions
              product={product}
              isOwner={isOwner}
              isAuthenticated={isAuthenticated}
              quantity={quantity}
              isInCart={isInCart}
              cartItemQuantity={cartItem?.quantity || 0}
              isAddingToCart={isAddingToCart}
              onIncrementQuantity={incrementQuantity}
              onDecrementQuantity={decrementQuantity}
              onAddToCart={onAddToCart}
              onStartChat={startChat}
              onEditProduct={() => setLocation(`/products/${productId}/edit`)}
              onViewCart={() => setLocation("/checkout")}
            />
          </div>
        </div>
      </div>

      {product?.sellerId && (
        <SafetyShieldModal
          sellerId={product.sellerId}
          open={showSafetyModal}
          onOpenChange={setShowSafetyModal}
          onAcknowledge={handleSafetyAcknowledge}
        />
      )}
    </div>
  );
}
