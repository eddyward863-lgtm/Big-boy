import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Star, Shield, UserPlus, UserCheck, CheckCircle, 
  Clock, ShoppingBag, Calendar, CircleDot, ExternalLink 
} from "lucide-react";
import { formatJoinDate, formatOnlineStatus, formatResponseTime, getSellerInitials, getSellerDisplayName } from "../utils";
import type { SellerInfoProps } from "../types";

export function SellerInfo({
  product,
  isOwner,
  isAuthenticated,
  followStats,
  onFollow,
  onUnfollow,
  isFollowPending,
  onNavigateToProfile,
}: SellerInfoProps) {
  const sellerInitials = getSellerInitials(product.seller);
  const sellerDisplayName = getSellerDisplayName(product.seller);
  const onlineStatus = formatOnlineStatus(product.seller?.updatedAt);

  return (
    <Card className="border-2">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <button
            onClick={onNavigateToProfile}
            className="relative group hover-elevate active-elevate-2 rounded-full transition-all cursor-pointer"
            data-testid="button-seller-avatar"
            type="button"
          >
            <Avatar className="h-16 w-16 border-2 border-background ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
              <AvatarImage src={product.seller?.profileImageUrl || undefined} />
              <AvatarFallback className="text-lg">{sellerInitials}</AvatarFallback>
            </Avatar>
            {onlineStatus.isActive && (
              <span 
                className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-green-500 border-2 border-background" 
                title={onlineStatus.text}
                data-testid="indicator-seller-online"
              />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <button 
                onClick={onNavigateToProfile}
                className="font-semibold text-lg truncate hover:underline cursor-pointer text-left"
                data-testid="text-seller-name"
                type="button"
              >
                {sellerDisplayName}
              </button>
              {product.seller?.isVerified && (
                <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" data-testid="icon-seller-verified" />
              )}
              {product.seller?.isTrustedSeller && (
                <Badge className="bg-blue-500 dark:bg-blue-600 flex-shrink-0">
                  <Shield className="h-3 w-3 mr-1" />
                  Trusted
                </Badge>
              )}
            </div>
            {product.seller?.instagramHandle && (
              <p className="text-sm text-muted-foreground" data-testid="text-seller-username">
                @{product.seller.instagramHandle}
              </p>
            )}
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => {
                  const trustScore = parseFloat(String(product.seller?.trustScore || "5.0"));
                  const filled = star <= Math.floor(trustScore);
                  const halfFilled = !filled && star === Math.ceil(trustScore) && trustScore % 1 >= 0.5;
                  return (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        filled 
                          ? "fill-yellow-400 text-yellow-400" 
                          : halfFilled 
                            ? "fill-yellow-400/50 text-yellow-400" 
                            : "text-muted-foreground/30"
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-sm font-medium ml-1" data-testid="text-seller-rating">
                {product.seller?.trustScore || "5.0"}
              </span>
              <span className="text-sm text-muted-foreground" data-testid="text-seller-reviews">
                ({product.seller?.totalRatings || 0} reviews)
              </span>
            </div>
          </div>
          {!isOwner && isAuthenticated && (
            <Button
              variant={followStats?.isFollowing ? "secondary" : "default"}
              size="sm"
              onClick={() => {
                if (followStats?.isFollowing) {
                  onUnfollow();
                } else {
                  onFollow();
                }
              }}
              disabled={isFollowPending}
              data-testid="button-follow-seller"
              className="gap-1 flex-shrink-0"
            >
              {followStats?.isFollowing ? (
                <>
                  <UserCheck className="h-4 w-4" />
                  Following
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Follow
                </>
              )}
            </Button>
          )}
        </div>

        <Separator className="my-4" />

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <CircleDot className={`h-4 w-4 flex-shrink-0 ${
              onlineStatus.isActive 
                ? "text-green-500" 
                : "text-muted-foreground"
            }`} />
            <span className="text-sm text-muted-foreground truncate" data-testid="text-seller-online-status">
              {onlineStatus.text}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm text-muted-foreground truncate" data-testid="text-seller-joined">
              Joined {formatJoinDate(product.seller?.createdAt)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm text-muted-foreground" data-testid="text-seller-sales">
              {product.seller?.totalSales || 0} sales
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm text-muted-foreground truncate" data-testid="text-seller-response-time">
              {formatResponseTime(product.seller?.responseTime)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground" data-testid="text-seller-follower-count">
            <span className="font-semibold text-foreground">{followStats?.followerCount || 0}</span> followers
          </span>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onNavigateToProfile}
            className="cursor-pointer"
            data-testid="button-view-seller-profile"
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            View Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
