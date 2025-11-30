import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Plus, Package, ShoppingBag, Clock, Rocket, Megaphone } from "lucide-react";
import type { AdTab } from "../types";

interface EmptyStateProps {
  activeTab: AdTab;
}

export function EmptyState({ activeTab }: EmptyStateProps) {
  const getEmptyStateContent = () => {
    switch (activeTab) {
      case "active":
        return {
          icon: <Package className="h-10 w-10 text-muted-foreground" />,
          title: "No Active Listings",
          description:
            "You don't have any active listings. Create a new ad to start selling.",
        };
      case "sold":
        return {
          icon: <ShoppingBag className="h-10 w-10 text-green-500" />,
          title: "No Sold Items",
          description: "Items you mark as sold will appear here.",
        };
      case "pending":
        return {
          icon: <Clock className="h-10 w-10 text-yellow-500" />,
          title: "No Pending Listings",
          description: "Listings awaiting approval will appear here.",
        };
      case "boosted":
        return {
          icon: <Rocket className="h-10 w-10 text-orange-500" />,
          title: "No Boosted Listings",
          description: "Boost your listings to get more visibility.",
        };
      default:
        return {
          icon: <Megaphone className="h-10 w-10 text-orange-500" />,
          title: "No Ads Yet",
          description: "Add products for customers to buy from you.",
        };
    }
  };

  const content = getEmptyStateContent();

  return (
    <Card data-testid="empty-state">
      <CardContent className="py-12 text-center">
        <div className="rounded-full bg-muted p-4 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
          {content.icon}
        </div>
        <h3 className="text-lg font-medium mb-2" data-testid="text-empty-title">
          {content.title}
        </h3>
        <p className="text-muted-foreground mb-4" data-testid="text-empty-description">
          {content.description}
        </p>
        <Button asChild data-testid="button-empty-cta">
          <Link href="/products/new">
            <Plus className="h-4 w-4 mr-2" />
            Create New Ad
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
