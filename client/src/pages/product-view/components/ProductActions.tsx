import { Button } from "@/components/ui/button";
import { 
  MessageSquare, ShoppingBag, ShoppingCart, 
  Loader2, Plus, Minus 
} from "lucide-react";
import type { ProductActionsProps } from "../types";

export function ProductActions({
  product,
  isOwner,
  isAuthenticated,
  quantity,
  isInCart,
  cartItemQuantity,
  isAddingToCart,
  onIncrementQuantity,
  onDecrementQuantity,
  onAddToCart,
  onStartChat,
  onEditProduct,
  onViewCart,
}: ProductActionsProps) {
  const isAvailable = product.isAvailable && !product.isSold;

  if (isOwner) {
    return (
      <div className="sticky bottom-0 bg-background pt-4 border-t space-y-3">
        <Button
          className="w-full"
          onClick={onEditProduct}
          data-testid="button-edit-product"
        >
          Edit Listing
        </Button>
      </div>
    );
  }

  return (
    <div className="sticky bottom-0 bg-background pt-4 border-t space-y-3">
      {isAvailable && (
        <div className="flex gap-2">
          <div className="flex items-center border rounded-md">
            <Button
              variant="ghost"
              size="icon"
              onClick={onDecrementQuantity}
              disabled={quantity <= 1}
              data-testid="button-decrease-quantity"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="px-4 font-medium min-w-[40px] text-center" data-testid="text-quantity">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={onIncrementQuantity}
              disabled={quantity >= 10}
              data-testid="button-increase-quantity"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Button
            className="flex-1"
            onClick={onAddToCart}
            disabled={isAddingToCart}
            data-testid="button-add-to-cart"
          >
            {isAddingToCart ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="mr-2 h-4 w-4" />
            )}
            {isInCart ? "Add More" : "Add to Cart"}
          </Button>
        </div>
      )}
      
      {isInCart && (
        <Button
          variant="outline"
          className="w-full"
          onClick={onViewCart}
          data-testid="button-view-cart"
        >
          <ShoppingBag className="mr-2 h-4 w-4" />
          View Cart ({cartItemQuantity} item{cartItemQuantity > 1 ? 's' : ''})
        </Button>
      )}
      
      <Button
        variant={isAvailable ? "outline" : "default"}
        className="w-full"
        onClick={onStartChat}
        data-testid="button-chat-seller"
      >
        <MessageSquare className="mr-2 h-4 w-4" />
        Chat with Seller
      </Button>
      
      {!isAvailable && (
        <p className="text-sm text-muted-foreground text-center">
          This item is no longer available for purchase
        </p>
      )}
    </div>
  );
}
