import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  MoreVertical,
  Eye,
  Pause,
  Play,
  Rocket,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { ProductWithAnalytics } from "../types";
import { canBoostProduct, canMarkAsSold, canToggleVisibility } from "../utils";

interface AdActionsMenuProps {
  product: ProductWithAnalytics;
  onToggleVisibility: (id: string) => void;
  onBoost: (product: ProductWithAnalytics) => void;
  onMarkAsSold: (id: string) => void;
  onDelete: (id: string) => void;
  isToggling?: boolean;
  isMarkingSold?: boolean;
}

export function AdActionsMenu({
  product,
  onToggleVisibility,
  onBoost,
  onMarkAsSold,
  onDelete,
  isToggling,
  isMarkingSold,
}: AdActionsMenuProps) {
  const canBoost = canBoostProduct(product);
  const canSell = canMarkAsSold(product);
  const canToggle = canToggleVisibility(product);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" data-testid={`button-menu-${product.id}`}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild data-testid={`menu-view-${product.id}`}>
          <Link href={`/products/${product.id}`}>
            <Eye className="h-4 w-4 mr-2" />
            View Listing
          </Link>
        </DropdownMenuItem>

        {canToggle && (
          <DropdownMenuItem
            onClick={() => onToggleVisibility(product.id)}
            disabled={isToggling}
            data-testid={`menu-toggle-${product.id}`}
          >
            {product.isAvailable ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Pause Listing
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Activate Listing
              </>
            )}
          </DropdownMenuItem>
        )}

        {canBoost && (
          <DropdownMenuItem
            onClick={() => onBoost(product)}
            data-testid={`menu-boost-${product.id}`}
          >
            <Rocket className="h-4 w-4 mr-2" />
            Boost Listing
          </DropdownMenuItem>
        )}

        {canSell && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onMarkAsSold(product.id)}
              disabled={isMarkingSold}
              className="text-green-600"
              data-testid={`menu-sold-${product.id}`}
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              Mark as Sold
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              className="text-destructive"
              data-testid={`menu-delete-${product.id}`}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Listing
            </DropdownMenuItem>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this listing?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your
                listing and remove it from the marketplace.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-testid="button-cancel-delete">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete(product.id)}
                className="bg-destructive text-destructive-foreground"
                data-testid="button-confirm-delete"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
