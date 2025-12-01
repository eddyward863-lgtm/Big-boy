import { Link } from "wouter";
import { useComparison, ComparisonProduct } from "@/contexts/ComparisonContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  X, 
  ArrowLeft, 
  Trash2, 
  ShoppingCart, 
  Star, 
  Package, 
  MapPin,
  User,
  Eye,
  MessageSquare,
  ImageOff,
  Crown,
  TrendingDown,
  Award
} from "lucide-react";
import { useState } from "react";

function getConditionLabel(condition: string): string {
  const labels: Record<string, string> = {
    new: "Brand New",
    like_new: "Like New",
    good: "Good",
    fair: "Fair",
  };
  return labels[condition] || condition;
}

function getConditionColor(condition: string): string {
  const colors: Record<string, string> = {
    new: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    like_new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    good: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    fair: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  };
  return colors[condition] || "bg-muted text-muted-foreground";
}

function ProductImage({ product, onRemove }: { product: ComparisonProduct; onRemove: () => void }) {
  const [imageError, setImageError] = useState(false);
  const images = product.images || [];
  const imageUrl = images[0] || "/placeholder-product.png";

  return (
    <div className="relative group">
      <Button
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="absolute -top-2 -right-2 z-10 bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
        data-testid={`button-remove-compare-${product.id}`}
      >
        <X className="h-4 w-4" />
      </Button>
      <Link href={`/products/${product.id}`}>
        <div className="aspect-square rounded-md overflow-hidden bg-muted cursor-pointer hover-elevate">
          {imageError ? (
            <div className="h-full w-full flex items-center justify-center">
              <ImageOff className="h-8 w-8 text-muted-foreground" />
            </div>
          ) : (
            <img
              src={imageUrl}
              alt={product.title}
              className="h-full w-full object-cover"
              onError={() => setImageError(true)}
              data-testid={`img-compare-product-${product.id}`}
            />
          )}
        </div>
      </Link>
    </div>
  );
}

function ComparisonTable({ products }: { products: ComparisonProduct[] }) {
  const { removeFromComparison } = useComparison();

  const prices = products.map(p => {
    const val = typeof p.price === 'number' ? p.price : parseFloat(p.price as string) || 0;
    return val;
  });
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);

  const conditionRank: Record<string, number> = {
    new: 4,
    like_new: 3,
    good: 2,
    fair: 1,
  };
  const conditions = products.map(p => conditionRank[p.condition || 'good'] || 0);
  const bestCondition = Math.max(...conditions);

  const views = products.map(p => p.views || 0);
  const highestViews = Math.max(...views);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="text-left p-3 font-semibold text-muted-foreground w-32">Attribute</th>
            {products.map(product => (
              <th key={product.id} className="p-3 text-center min-w-[200px]">
                <ProductImage 
                  product={product} 
                  onRemove={() => removeFromComparison(product.id)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground">Product Name</td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                <Link href={`/products/${product.id}`}>
                  <span 
                    className="font-semibold line-clamp-2 hover:underline cursor-pointer"
                    data-testid={`text-compare-title-${product.id}`}
                  >
                    {product.title}
                  </span>
                </Link>
              </td>
            ))}
          </tr>

          <tr className="border-t bg-muted/30">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Price
            </td>
            {products.map(product => {
              const priceValue = typeof product.price === 'number' ? product.price : parseFloat(product.price as string) || 0;
              const isLowest = priceValue === lowestPrice && products.length > 1;
              const originalPriceValue = product.originalPrice;
              const originalPrice = originalPriceValue ? (typeof originalPriceValue === 'number' ? originalPriceValue : parseFloat(originalPriceValue as string) || 0) : null;
              const isOnSale = product.isOnSale && originalPrice && originalPrice > priceValue;
              
              return (
                <td key={product.id} className="p-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span 
                      className={`text-lg font-bold ${isLowest ? 'text-green-600 dark:text-green-400' : ''} ${isOnSale ? 'text-red-500 dark:text-red-400' : ''}`}
                      data-testid={`text-compare-price-${product.id}`}
                    >
                      ₦{priceValue.toLocaleString()}
                    </span>
                    {isOnSale && originalPrice && (
                      <span className="text-xs text-muted-foreground line-through">
                        ₦{originalPrice.toLocaleString()}
                      </span>
                    )}
                    {isLowest && (
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" size="sm">
                        <Crown className="h-3 w-3 mr-1" />
                        Best Price
                      </Badge>
                    )}
                  </div>
                </td>
              );
            })}
          </tr>

          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <Package className="h-4 w-4" />
              Condition
            </td>
            {products.map(product => {
              const conditionValue = conditionRank[product.condition || 'good'] || 0;
              const isBest = conditionValue === bestCondition && products.length > 1 && bestCondition > 0;
              
              return (
                <td key={product.id} className="p-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <Badge 
                      className={getConditionColor(product.condition || 'good')}
                      data-testid={`badge-compare-condition-${product.id}`}
                    >
                      {getConditionLabel(product.condition || 'good')}
                    </Badge>
                    {isBest && (
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" size="sm">
                        <Award className="h-3 w-3 mr-1" />
                        Best Condition
                      </Badge>
                    )}
                  </div>
                </td>
              );
            })}
          </tr>

          <tr className="border-t bg-muted/30">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4" />
              Seller
            </td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                <div className="flex flex-col items-center gap-1">
                  {product.seller ? (
                    <Link href={`/profile/${product.sellerId}`}>
                      <span 
                        className="font-medium hover:underline cursor-pointer"
                        data-testid={`text-compare-seller-${product.id}`}
                      >
                        {product.seller.firstName || "Seller"}
                      </span>
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">Unknown</span>
                  )}
                  {product.seller?.isVerified && (
                    <Badge variant="outline" size="sm" className="text-blue-600 border-blue-600">
                      Verified
                    </Badge>
                  )}
                </div>
              </td>
            ))}
          </tr>

          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <Star className="h-4 w-4" />
              Seller Rating
            </td>
            {products.map(product => {
              const rating = product.seller?.rating;
              return (
                <td key={product.id} className="p-3 text-center">
                  {rating !== undefined && rating !== null ? (
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{rating.toFixed(1)}</span>
                    </div>
                  ) : (
                    <span className="text-muted-foreground text-sm">No rating</span>
                  )}
                </td>
              );
            })}
          </tr>

          <tr className="border-t bg-muted/30">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Location
            </td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                <span 
                  className="text-sm"
                  data-testid={`text-compare-location-${product.id}`}
                >
                  {product.locationName || product.location || "Not specified"}
                </span>
              </td>
            ))}
          </tr>

          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Popularity
            </td>
            {products.map(product => {
              const viewCount = product.views || 0;
              const isMostViewed = viewCount === highestViews && products.length > 1 && highestViews > 0;
              
              return (
                <td key={product.id} className="p-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm">
                      {viewCount.toLocaleString()} views
                    </span>
                    {isMostViewed && (
                      <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" size="sm">
                        Most Popular
                      </Badge>
                    )}
                  </div>
                </td>
              );
            })}
          </tr>

          <tr className="border-t bg-muted/30">
            <td className="p-3 font-medium text-muted-foreground">Availability</td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                {product.isSold ? (
                  <Badge variant="destructive">Sold</Badge>
                ) : product.isAvailable ? (
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                    Available
                  </Badge>
                ) : (
                  <Badge variant="secondary">Unavailable</Badge>
                )}
              </td>
            ))}
          </tr>

          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground">Stock</td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                <span className={`text-sm ${(product.stockQuantity || 0) <= 5 ? 'text-orange-600 dark:text-orange-400' : ''}`}>
                  {product.stockQuantity || 0} in stock
                </span>
              </td>
            ))}
          </tr>

          {products.some(p => p.productVariants) && (
            <tr className="border-t bg-muted/30">
              <td className="p-3 font-medium text-muted-foreground">Variants</td>
              {products.map(product => {
                const variants = product.productVariants as any;
                return (
                  <td key={product.id} className="p-3 text-center">
                    <div className="flex flex-col gap-1 text-sm">
                      {variants?.sizes?.length > 0 && (
                        <div>
                          <span className="text-muted-foreground">Sizes: </span>
                          {variants.sizes.join(", ")}
                        </div>
                      )}
                      {variants?.colors?.length > 0 && (
                        <div>
                          <span className="text-muted-foreground">Colors: </span>
                          {variants.colors.join(", ")}
                        </div>
                      )}
                      {variants?.customOptions?.map((opt: any, idx: number) => (
                        <div key={idx}>
                          <span className="text-muted-foreground">{opt.name}: </span>
                          {opt.values?.join(", ")}
                        </div>
                      ))}
                      {!variants?.sizes?.length && !variants?.colors?.length && !variants?.customOptions?.length && (
                        <span className="text-muted-foreground">No variants</span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          )}

          <tr className="border-t">
            <td className="p-3 font-medium text-muted-foreground">Actions</td>
            {products.map(product => (
              <td key={product.id} className="p-3 text-center">
                <div className="flex flex-col gap-2">
                  <Link href={`/products/${product.id}`}>
                    <Button 
                      variant="default" 
                      size="sm" 
                      className="w-full"
                      data-testid={`button-view-product-${product.id}`}
                    >
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      View Product
                    </Button>
                  </Link>
                  <Link href={`/messages/${product.sellerId}`}>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      data-testid={`button-contact-seller-compare-${product.id}`}
                    >
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Contact Seller
                    </Button>
                  </Link>
                </div>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function EmptyComparison() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="rounded-full bg-muted p-6 mb-4">
        <Package className="h-12 w-12 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold mb-2">No products to compare</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        Add products to your comparison list by clicking the "Compare" button on any product card. 
        You can compare up to 4 products side by side.
      </p>
      <Link href="/">
        <Button data-testid="button-browse-products">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Browse Products
        </Button>
      </Link>
    </div>
  );
}

export default function ComparePage() {
  const { comparisonItems, clearComparison, comparisonCount } = useComparison();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-compare-title">
                Product Comparison
              </h1>
              <p className="text-sm text-muted-foreground">
                {comparisonCount} of 4 products selected
              </p>
            </div>
          </div>
          {comparisonCount > 0 && (
            <Button 
              variant="outline" 
              onClick={clearComparison}
              data-testid="button-clear-comparison"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {comparisonCount === 0 ? (
          <EmptyComparison />
        ) : (
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-lg">Comparing {comparisonCount} Products</CardTitle>
            </CardHeader>
            <Separator className="my-4" />
            <CardContent className="p-0 overflow-hidden">
              <ComparisonTable products={comparisonItems} />
            </CardContent>
          </Card>
        )}

        {comparisonCount > 0 && comparisonCount < 4 && (
          <div className="mt-6 p-4 bg-muted/50 rounded-md text-center">
            <p className="text-sm text-muted-foreground mb-3">
              You can add {4 - comparisonCount} more product{4 - comparisonCount > 1 ? 's' : ''} to compare
            </p>
            <Link href="/">
              <Button variant="outline" data-testid="button-add-more-products">
                Add More Products
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
