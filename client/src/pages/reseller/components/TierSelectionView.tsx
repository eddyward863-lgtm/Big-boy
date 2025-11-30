import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Store, Loader2, AlertCircle } from "lucide-react";
import { TIER_INFO } from "../constants";
import { useResellerSetup } from "../hooks";
import { TierCard } from "./TierCard";
import type { Wallet } from "../types";

interface TierSelectionViewProps {
  wallet: Wallet | undefined;
}

export function TierSelectionView({ wallet }: TierSelectionViewProps) {
  const {
    selectedTier,
    setSelectedTier,
    step,
    form,
    createResellerMutation,
    selectedTierInfo,
    hasEnoughBalance,
    handleContinue,
    handleBack,
    onSubmit,
  } = useResellerSetup(wallet);

  if (step === "setup") {
    return (
      <div className="container max-w-2xl mx-auto py-6 px-4">
        <div className="mb-6">
          <Button variant="ghost" onClick={handleBack} data-testid="button-back-to-tiers">
            Back to Plans
          </Button>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Store className="h-5 w-5" />
              Set Up Your Reseller Site
            </CardTitle>
            <CardDescription>
              Configure your {selectedTierInfo.name} plan (₦{selectedTierInfo.price.toLocaleString()})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="siteName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Site Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="My VTU Business" {...field} data-testid="input-site-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="subdomain"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subdomain *</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2">
                          <Input 
                            placeholder="my-vtu-business" 
                            {...field} 
                            onChange={(e) => field.onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                            data-testid="input-subdomain"
                          />
                          <span className="text-sm text-muted-foreground whitespace-nowrap">.eksuplug.com</span>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="siteDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Site Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your VTU business..." 
                          {...field} 
                          data-testid="input-site-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email" 
                            placeholder="contact@example.com" 
                            {...field} 
                            data-testid="input-contact-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Phone</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="08012345678" 
                            {...field} 
                            data-testid="input-contact-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="whatsappNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>WhatsApp Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="08012345678" 
                          {...field} 
                          data-testid="input-whatsapp"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Your business name" 
                          {...field} 
                          data-testid="input-business-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium">Setup Fee:</span>
                    <span className="text-xl font-bold">₦{selectedTierInfo.price.toLocaleString()}</span>
                  </div>
                  
                  {!hasEnoughBalance && (
                    <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-md mb-4">
                      <AlertCircle className="h-4 w-4 text-destructive" />
                      <span className="text-sm text-destructive">
                        Insufficient balance. You need ₦{selectedTierInfo.price.toLocaleString()} to proceed.
                      </span>
                    </div>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={!hasEnoughBalance || createResellerMutation.isPending}
                    data-testid="button-create-reseller"
                  >
                    {createResellerMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Create Reseller Site (₦{selectedTierInfo.price.toLocaleString()})
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl mx-auto py-6 px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Become a VTU Reseller</h1>
        <p className="text-muted-foreground">
          Start your own VTU business with your personalized subdomain. Earn commissions on every sale!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {TIER_INFO.map((tier) => (
          <TierCard
            key={tier.id}
            tier={tier}
            isSelected={selectedTier === tier.id}
            onSelect={() => setSelectedTier(tier.id)}
          />
        ))}
      </div>

      <div className="text-center">
        <div className="mb-4 text-sm text-muted-foreground">
          Your current balance: <span className="font-medium text-foreground">₦{wallet && wallet.balance ? parseFloat(wallet.balance).toLocaleString() : "0"}</span>
        </div>
        <Button 
          size="lg" 
          onClick={handleContinue}
          disabled={!hasEnoughBalance}
          data-testid="button-continue-setup"
        >
          Continue with {selectedTierInfo.name} Plan
        </Button>
        {!hasEnoughBalance && (
          <p className="text-sm text-destructive mt-2">
            Please fund your wallet to continue
          </p>
        )}
      </div>
    </div>
  );
}
