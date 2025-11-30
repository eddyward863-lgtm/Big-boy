import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

interface PageHeaderProps {
  totalCount: number;
  isLoading?: boolean;
}

export function PageHeader({ totalCount, isLoading }: PageHeaderProps) {
  if (isLoading) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <Skeleton className="h-8 w-32 mb-2" />
          <Skeleton className="h-5 w-48" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-page-title">
          My Ads
        </h1>
        <p className="text-muted-foreground" data-testid="text-page-subtitle">
          Manage your product listings ({totalCount} total)
        </p>
      </div>
      <Button asChild data-testid="button-create-ad">
        <Link href="/products/new">
          <Plus className="h-4 w-4 mr-2" />
          Create New Ad
        </Link>
      </Button>
    </div>
  );
}
