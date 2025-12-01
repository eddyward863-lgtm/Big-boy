import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tag } from "lucide-react";
import type { PricingSectionProps } from "../types";

export function PricingSection({ control, isOnSale }: PricingSectionProps) {
  return (
    <>
      <div className="border rounded-md p-4 space-y-4 bg-muted/30">
        <FormField
          control={control}
          name="isOnSale"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between">
              <div className="space-y-0.5">
                <FormLabel className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Put on Sale
                </FormLabel>
                <p className="text-sm text-muted-foreground">
                  Show a discount badge and strikethrough original price
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-on-sale"
                />
              </FormControl>
            </FormItem>
          )}
        />

        {isOnSale && (
          <FormField
            control={control}
            name="originalPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Original Price (₦) - Before Discount</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Enter original price before discount"
                    {...field}
                    value={field.value || ""}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    min={0}
                    step={1}
                    data-testid="input-original-price"
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">
                  This will be shown with a strikethrough next to the sale price
                </p>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          control={control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{isOnSale ? "Sale Price (₦)" : "Price (₦)"}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="numeric"
                  placeholder="0"
                  {...field}
                  onKeyDown={(e) => {
                    if (["e", "E", "+", "-"].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  min={0}
                  step={1}
                  data-testid="input-product-price"
                />
              </FormControl>
              {isOnSale && (
                <p className="text-xs text-muted-foreground">
                  This is the discounted price customers will pay
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </>
  );
}
