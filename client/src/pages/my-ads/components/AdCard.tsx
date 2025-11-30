import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Eye, MessageSquare } from "lucide-react";
import { AdStatusBadge } from "./AdStatusBadge";
import { AdActionsMenu } from "./AdActionsMenu";
import type { ProductWithAnalytics } from "../types";

interface AdCardProps {
  product: ProductWithAnalytics;
  onToggleVisibility: (id: string) => void;
  onBoost: (product: ProductWithAnalytics) => void;
  onMarkAsSold: (id: string) => void;
  onDelete: (id: string) => void;
  isToggling?: boolean;
  isMarkingSold?: boolean;
}

export function AdCard({
  product,
  onToggleVisibility,
  onBoost,
  onMarkAsSold,
  onDelete,
  isToggling,
  isMarkingSold,
}: AdCardProps) {
  const imageUrl = product.images?.[0] || "/placeholder.svg";

  return (
    <Card className="overflow-hidden" data-testid={`card-product-${product.id}`}>
      <div className="aspect-square relative">
        <img
          src={imageUrl.startsWith("/uploads") ? imageUrl : imageUrl}
          alt={product.title}
          className="object-cover w-full h-full"
          loading="lazy"
          data-testid={`img-product-${product.id}`}
        />
        <AdStatusBadge product={product} />
      </div>
      <CardContent className="p-3">
        <h3
          className="font-medium truncate mb-1"
          data-testid={`text-title-${product.id}`}
        >
          {product.title}
        </h3>
        <p className="text-lg font-bold mb-2" data-testid={`text-price-${product.id}`}>
          ₦{parseFloat(product.price).toLocaleString()}
        </p>

        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground mb-3">
          <span className="flex items-center gap-1" data-testid={`text-views-${product.id}`}>
            <Eye className="h-4 w-4" />
            {product.views || 0}
          </span>
          <span
            className="flex items-center gap-1"
            data-testid={`text-inquiries-${product.id}`}
          >
            <MessageSquare className="h-4 w-4" />
            {product.inquiryCount || product.inquiries || 0}
          </span>
          <Badge
            variant="outline"
            className="text-xs"
            data-testid={`badge-condition-${product.id}`}
          >
            {product.condition}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            asChild
            data-testid={`button-edit-${product.id}`}
          >
            <Link href={`/products/${product.id}/edit`}>
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Link>
          </Button>

          <AdActionsMenu
            product={product}
            onToggleVisibility={onToggleVisibility}
            onBoost={onBoost}
            onMarkAsSold={onMarkAsSold}
            onDelete={onDelete}
            isToggling={isToggling}
            isMarkingSold={isMarkingSold}
          />
        </div>
      </CardContent>
    </Card>
  );
}
