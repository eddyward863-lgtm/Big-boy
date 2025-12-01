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
  ProductActions,
  ShareToPlugDialog 
} from "./components";
import { parseProductPrice, calculateDiscount } from "./utils";
import { useToast } from "@/hooks/use-toast";

export default function ProductView() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { toast } = useToast();

  const productId = id || "";

  const {
    product,
    isLoading,
    isAuthenticated,
    isOwner,
    distanceDisplay,
    isInWishlist,
    followStats,
    followMutation,
    unfollowMutation,
    addToWishlistMutation,
    removeFromWishlistMutation,
    handleWishlistToggle,
  } = useProductData(productId);

  const {
    showSafetyModal,
    setShowSafetyModal,
    showCopied,
    showShareToPlugDialog,
    setShowShareToPlugDialog,
    startChat,
    handleSafetyAcknowledge,
    handleShare,
    handleShareToPlug,
  } = useSellerContact({
    productId,
    sellerId: product?.sellerId,
    isAuthenticated,
  });

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [productId]);

  const handleCallSeller = () => {
    const phone = product?.seller?.phoneNumber;
    if (phone) {
      window.location.href = `tel:${phone}`;
    } else {
      toast({
        variant: "destructive",
        title: "No phone number",
        description: "Seller hasn't shared their phone number",
      });
    }
  };

  const handleWhatsAppSeller = () => {
    const phone = product?.seller?.phoneNumber;
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      const nigerinaPhone = cleanPhone.startsWith('0') 
        ? '234' + cleanPhone.substring(1) 
        : cleanPhone.startsWith('234') 
          ? cleanPhone 
          : '234' + cleanPhone;
      const message = encodeURIComponent(`Hi, I'm interested in "${product?.title}" listed on Campus Marketplace.`);
      window.open(`https://wa.me/${nigerinaPhone}?text=${message}`, '_blank');
    } else {
      toast({
        variant: "destructive",
        title: "No WhatsApp",
        description: "Seller hasn't shared their phone number",
      });
    }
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
              onShareToPlug={handleShareToPlug}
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
              onStartChat={startChat}
              onEditProduct={() => setLocation(`/products/${productId}/edit`)}
              onCallSeller={handleCallSeller}
              onWhatsAppSeller={handleWhatsAppSeller}
              sellerPhone={product.seller?.phoneNumber || null}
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

      <ShareToPlugDialog
        open={showShareToPlugDialog}
        onOpenChange={setShowShareToPlugDialog}
        product={product}
      />
    </div>
  );
}
