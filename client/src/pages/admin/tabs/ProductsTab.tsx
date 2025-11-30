import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductTable } from "../components";
import type { Product } from "@shared/schema";

export function ProductsTab() {
  const { toast } = useToast();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/products"],
  });

  const approveProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      return await apiRequest("PUT", `/api/admin/products/${productId}/approve`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({
        title: "Success",
        description: "Product approved successfully",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Moderation</CardTitle>
      </CardHeader>
      <CardContent>
        <ProductTable
          products={products}
          isLoading={isLoading}
          onApprove={(productId) => approveProductMutation.mutate(productId)}
        />
      </CardContent>
    </Card>
  );
}
