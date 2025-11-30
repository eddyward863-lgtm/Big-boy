import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";

interface EmptyCartProps {
  onStartShopping: () => void;
}

export function EmptyCart({ onStartShopping }: EmptyCartProps) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <ShoppingCart className="h-16 w-16 text-muted-foreground" />
            <h2 className="text-xl font-semibold">Your Cart is Empty</h2>
            <p className="text-muted-foreground">
              Add some items to your cart to proceed with checkout
            </p>
            <Button onClick={onStartShopping} data-testid="button-start-shopping">
              Start Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
