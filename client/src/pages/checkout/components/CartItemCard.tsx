import { Badge } from "@/components/ui/badge";
import { parsePrice, formatCurrency } from "../utils";
import type { CartItemWithProduct } from "../types";

interface CartItemCardProps {
  item: CartItemWithProduct;
}

export function CartItemCard({ item }: CartItemCardProps) {
  const images = item.product.images || [];
  const imageUrl = images[0] || "/placeholder-product.png";
  const price = parsePrice(item.product.price);
  const quantity = item.quantity ?? 1;
  const itemTotal = price * quantity;

  return (
    <div className="flex gap-4 py-3" data-testid={`checkout-item-${item.id}`}>
      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border">
        <img
          src={imageUrl}
          alt={item.product.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="flex flex-1 flex-col">
        <h4
          className="text-sm font-medium line-clamp-2"
          data-testid={`checkout-item-title-${item.id}`}
        >
          {item.product.title}
        </h4>
        <p className="text-sm text-muted-foreground">
          {formatCurrency(price)} x {quantity}
        </p>
        <div className="mt-auto flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">
            Qty: {quantity}
          </Badge>
          <p
            className="text-sm font-semibold"
            data-testid={`checkout-item-total-${item.id}`}
          >
            {formatCurrency(itemTotal)}
          </p>
        </div>
      </div>
    </div>
  );
}
