import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import { purchaseSchema, AIRTIME_LIMITS } from "../constants";
import { OrderSummary } from "./OrderSummary";
import { useToast } from "@/hooks/use-toast";
import type { DataPlan, ServiceTab, PurchaseFormData } from "../types";

interface PurchaseFormProps {
  serviceType: ServiceTab;
  selectedPlan: DataPlan | null;
  airtimeAmount: string;
  primaryColor: string;
  isPending: boolean;
  onSubmit: (data: PurchaseFormData) => void;
}

export function PurchaseForm({
  serviceType,
  selectedPlan,
  airtimeAmount,
  primaryColor,
  isPending,
  onSubmit,
}: PurchaseFormProps) {
  const { toast } = useToast();

  const form = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      phoneNumber: "",
      email: "",
    },
  });

  const handleSubmit = (formData: PurchaseFormData) => {
    if (serviceType === "data" && !selectedPlan) {
      toast({
        title: "Select a Plan",
        description: "Please select a data plan to continue",
        variant: "destructive",
      });
      return;
    }

    if (serviceType === "airtime") {
      const amount = parseFloat(airtimeAmount);
      if (!amount || amount < AIRTIME_LIMITS.min || amount > AIRTIME_LIMITS.max) {
        toast({
          title: "Invalid Amount",
          description: `Airtime amount must be between ₦${AIRTIME_LIMITS.min} and ₦${AIRTIME_LIMITS.max.toLocaleString()}`,
          variant: "destructive",
        });
        return;
      }
    }

    onSubmit(formData);
  };

  const isDisabled = 
    isPending || 
    (serviceType === "data" && !selectedPlan) ||
    (serviceType === "airtime" && !airtimeAmount);

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Complete Purchase</CardTitle>
        <CardDescription>
          Enter your phone number to receive the {serviceType}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="08012345678" 
                      {...field} 
                      data-testid="input-phone"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="you@example.com" 
                      {...field} 
                      data-testid="input-email"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <OrderSummary
              serviceType={serviceType}
              selectedPlan={selectedPlan}
              airtimeAmount={airtimeAmount}
            />

            <Button 
              type="submit" 
              className="w-full"
              disabled={isDisabled}
              style={{ backgroundColor: primaryColor }}
              data-testid="button-purchase"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>Pay Now</>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
