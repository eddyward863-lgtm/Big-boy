import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Product } from "@shared/schema";

interface ProductTableProps {
  products: Product[] | undefined;
  isLoading: boolean;
  onApprove: (productId: string) => void;
}

export function ProductTable({ 
  products, 
  isLoading, 
  onApprove 
}: ProductTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <p className="text-center py-8 text-muted-foreground">No products found</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Views</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={product.images[0] || "/placeholder-product.png"}
                    alt={product.title}
                    className="h-12 w-12 rounded object-cover"
                    loading="lazy"
                  />
                  <p className="font-medium line-clamp-1" data-testid={`text-product-title-${product.id}`}>
                    {product.title}
                  </p>
                </div>
              </TableCell>
              <TableCell className="font-medium">
                ₦{parseFloat(product.price as string).toLocaleString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-1 flex-wrap">
                  {product.isFlagged && (
                    <Badge variant="destructive">Flagged</Badge>
                  )}
                  {!product.isApproved && (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                  {product.isApproved && !product.isFlagged && (
                    <Badge variant="default">Approved</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>{product.views || 0}</TableCell>
              <TableCell className="text-right">
                {!product.isApproved && (
                  <Button
                    size="sm"
                    onClick={() => onApprove(product.id)}
                    data-testid={`button-approve-${product.id}`}
                  >
                    Approve
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
