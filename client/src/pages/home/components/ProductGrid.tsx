import { ProductCard } from "@/components/features/ProductCard";
import { SponsoredAdCard } from "@/components/features/SponsoredAdCard";
import type { SponsoredAd } from "@shared/schema";
import type { ProductWithSeller } from "../types";

interface ProductGridProps {
  products: ProductWithSeller[];
  sponsoredAds: SponsoredAd[];
}

export function ProductGrid({ products, sponsoredAds }: ProductGridProps) {
  return (
    <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
      {products.map((product, index) => {
        const elements = [
          <ProductCard key={product.id} product={product} />
        ];
        
        const adIndex = Math.floor((index + 1) / 6);
        if ((index + 1) % 6 === 0 && sponsoredAds[adIndex - 1]) {
          elements.push(
            <SponsoredAdCard 
              key={`ad-${sponsoredAds[adIndex - 1].id}`} 
              ad={sponsoredAds[adIndex - 1]} 
              variant="marketplace"
            />
          );
        }
        
        return elements;
      })}
    </div>
  );
}
