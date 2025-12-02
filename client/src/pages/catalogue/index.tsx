import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { 
  CheckCircle, 
  Shield, 
  GraduationCap, 
  MapPin, 
  Users, 
  UserPlus,
  Package,
  ArrowLeft,
} from "lucide-react";

interface SellerCatalogueResponse {
  seller: {
    id: string;
    firstName: string;
    lastName: string;
    username: string | null;
    profileImageUrl: string | null;
    bio: string | null;
    isVerified: boolean;
    isTrustedSeller: boolean;
    studentVerified: boolean;
    ninVerified: boolean;
    createdAt: string;
    location: string | null;
  };
  stats: {
    followerCount: number;
    followingCount: number;
    productCount: number;
    isFollowing: boolean;
  };
  products: Array<{
    id: string;
    title: string;
    description: string;
    price: string;
    originalPrice: string | null;
    isOnSale: boolean;
    images: string[];
    condition: string;
    location: string | null;
    categoryId: string | null;
    views: number;
    createdAt: string;
    negotiable: boolean;
    isAvailable: boolean;
  }>;
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
}

function formatPrice(price: string): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(parseFloat(price));
}

function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-square w-full" />
      <CardContent className="p-3">
        <Skeleton className="h-4 w-3/4 mb-2" />
        <Skeleton className="h-5 w-1/2" />
      </CardContent>
    </Card>
  );
}

export default function CataloguePage() {
  const { sellerId } = useParams<{ sellerId: string }>();
  const { isAuthenticated } = useAuth();

  const { data: catalogue, isLoading, error } = useQuery<SellerCatalogueResponse>({
    queryKey: ['/api/sellers', sellerId, 'catalogue'],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Skeleton className="h-20 w-20 rounded-full" />
            <div>
              <Skeleton className="h-6 w-40 mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !catalogue) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Seller Not Found</h2>
          <p className="text-muted-foreground mb-4">
            This seller profile doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link href="/">Go to Homepage</Link>
          </Button>
        </div>
      </div>
    );
  }

  const { seller, stats, products } = catalogue;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-lg font-semibold">Seller Catalogue</h1>
        </div>
        
        <Card className="mb-6" data-testid="seller-profile-card">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={seller.profileImageUrl || undefined} alt={seller.firstName} />
                <AvatarFallback className="text-lg">
                  {getInitials(seller.firstName, seller.lastName)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h2 className="text-xl font-bold" data-testid="seller-name">
                    {seller.firstName} {seller.lastName}
                  </h2>
                  {seller.isVerified && (
                    <CheckCircle className="w-5 h-5 text-blue-500" data-testid="badge-verified" />
                  )}
                  {seller.isTrustedSeller && (
                    <Badge variant="secondary" className="gap-1" data-testid="badge-trusted">
                      <Shield className="w-3 h-3" />
                      Trusted
                    </Badge>
                  )}
                  {seller.studentVerified && (
                    <Badge variant="outline" className="gap-1" data-testid="badge-student">
                      <GraduationCap className="w-3 h-3" />
                      Student
                    </Badge>
                  )}
                </div>
                
                {seller.username && (
                  <p className="text-sm text-muted-foreground" data-testid="seller-username">
                    @{seller.username}
                  </p>
                )}
                
                {seller.bio && (
                  <p className="text-sm mt-2 max-w-md" data-testid="seller-bio">
                    {seller.bio}
                  </p>
                )}
                
                {seller.location && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                    <MapPin className="w-4 h-4" />
                    <span data-testid="seller-location">{seller.location}</span>
                  </div>
                )}
                
                <div className="flex items-center justify-center sm:justify-start gap-4 mt-3">
                  <div className="text-center" data-testid="stat-followers">
                    <span className="font-semibold">{stats.followerCount}</span>
                    <span className="text-sm text-muted-foreground ml-1">Followers</span>
                  </div>
                  <div className="text-center" data-testid="stat-following">
                    <span className="font-semibold">{stats.followingCount}</span>
                    <span className="text-sm text-muted-foreground ml-1">Following</span>
                  </div>
                  <div className="text-center" data-testid="stat-products">
                    <span className="font-semibold">{stats.productCount}</span>
                    <span className="text-sm text-muted-foreground ml-1">Products</span>
                  </div>
                </div>
                
                <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                  {isAuthenticated ? (
                    <Button asChild>
                      <Link href={`/profile/${seller.id}`}>
                        <Users className="w-4 h-4 mr-2" />
                        View Full Profile
                      </Link>
                    </Button>
                  ) : (
                    <Button asChild>
                      <Link href="/api/login">
                        <UserPlus className="w-4 h-4 mr-2" />
                        Login to Follow
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold" data-testid="products-heading">
            Products ({products.length})
          </h3>
        </div>
        
        {products.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-medium mb-1">No Products Yet</h3>
              <p className="text-sm text-muted-foreground">
                This seller hasn't listed any products yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <Link key={product.id} href={`/products/${product.id}`}>
                <Card 
                  className="overflow-hidden hover-elevate cursor-pointer"
                  data-testid={`product-card-${product.id}`}
                >
                  <div className="aspect-square relative bg-muted">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    {product.isOnSale && (
                      <Badge className="absolute top-2 left-2" variant="destructive">
                        Sale
                      </Badge>
                    )}
                    {!product.isAvailable && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Badge variant="secondary">Sold</Badge>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <h4 className="font-medium text-sm line-clamp-2 mb-1" data-testid={`product-title-${product.id}`}>
                      {product.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary" data-testid={`product-price-${product.id}`}>
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && product.isOnSale && (
                        <span className="text-xs text-muted-foreground line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>
                    {product.condition && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        {product.condition}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
