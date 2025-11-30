import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, Rocket, TrendingUp } from "lucide-react";
import { BOOST_OPTIONS } from "../constants";
import type { ProductWithAnalytics } from "../types";

interface BoostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductWithAnalytics | null;
  onBoost: (params: {
    productId: string;
    type: string;
    duration: number;
    amount: string;
  }) => void;
  isPending?: boolean;
}

const BOOST_ICONS = {
  "Basic Boost": Zap,
  "Premium Boost": Rocket,
  "Super Boost": TrendingUp,
};

export function BoostDialog({
  open,
  onOpenChange,
  product,
  onBoost,
  isPending,
}: BoostDialogProps) {
  const handleBoostSelect = (option: (typeof BOOST_OPTIONS)[number]) => {
    if (!product) return;
    onBoost({
      productId: product.id,
      type: option.type,
      duration: option.duration,
      amount: option.amount,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle data-testid="dialog-boost-title">Boost Your Listing</DialogTitle>
          <DialogDescription data-testid="dialog-boost-description">
            Get more visibility for "{product?.title}" by boosting it to the top of
            search results.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {BOOST_OPTIONS.map((option, index) => {
            const Icon = BOOST_ICONS[option.label as keyof typeof BOOST_ICONS] || Zap;
            const isSuper = option.highlight;

            return (
              <div
                key={index}
                className={`border rounded-md p-4 cursor-pointer hover-elevate ${
                  isSuper ? "border-orange-500" : ""
                }`}
                onClick={() => !isPending && handleBoostSelect(option)}
                data-testid={`boost-option-${option.label.toLowerCase().replace(" ", "-")}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-full p-2 ${
                        isSuper
                          ? "bg-gradient-to-br from-orange-400 to-pink-500"
                          : option.label === "Basic Boost"
                            ? "bg-blue-100 dark:bg-blue-900"
                            : "bg-orange-100 dark:bg-orange-900"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          isSuper
                            ? "text-white"
                            : option.label === "Basic Boost"
                              ? "text-blue-600 dark:text-blue-400"
                              : "text-orange-600 dark:text-orange-400"
                        }`}
                      />
                    </div>
                    <div>
                      <h4 className="font-medium">{option.label}</h4>
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">
                      ₦{parseInt(option.amount).toLocaleString()}
                    </p>
                    {isSuper && <Badge variant="secondary">Best Value</Badge>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="button-cancel-boost"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
