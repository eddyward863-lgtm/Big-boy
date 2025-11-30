import { useLocation } from "wouter";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard } from "../components/ListingCard";
import type { Product } from "@shared/schema";

interface ListingsTabProps {
  products: Product[] | undefined;
  isLoading: boolean;
  isOwnProfile: boolean;
}

export function ListingsTab({ products, isLoading, isOwnProfile }: ListingsTabProps) {
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (products && products.length > 0) {
    return (
      <div>
        {products.map(product => (
          <ListingCard key={product.id} product={product} />
        ))}
      </div>
    );
  }

  return (
    <Card className="p-8 text-center">
      <Store className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p className="text-muted-foreground">No products listed</p>
      {isOwnProfile && (
        <Button 
          variant="outline" 
          className="mt-4"
          onClick={() => setLocation("/seller-dashboard")}
        >
          List a product
        </Button>
      )}
    </Card>
  );
}
