import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@shared/schema";

interface ListingCardProps {
  product: Product;
}

export function ListingCard({ product }: ListingCardProps) {
  const [, setLocation] = useLocation();
  
  return (
    <Card className="mb-3 hover-elevate cursor-pointer" onClick={() => setLocation(`/product/${product.id}`)}>
      <CardContent className="pt-4 pb-3">
        <div className="flex gap-3">
          {product.images && product.images.length > 0 && (
            <img
              src={product.images[0]}
              alt={product.title}
              className="h-20 w-20 object-cover rounded-md flex-shrink-0"
              loading="lazy"
            />
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm line-clamp-2">{product.title}</h4>
            <p className="text-lg font-bold text-primary mt-1">
              ₦{Number(product.price).toLocaleString()}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className="text-xs">
                {product.condition}
              </Badge>
              {product.isSold && (
                <Badge variant="destructive" className="text-xs">Sold</Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
