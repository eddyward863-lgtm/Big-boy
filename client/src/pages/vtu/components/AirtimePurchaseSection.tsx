import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, Loader2, Phone } from "lucide-react";
import { Link } from "wouter";
import { NetworkSelector } from "./NetworkSelector";
import { PhoneInput } from "./PhoneInput";
import { AIRTIME_AMOUNTS } from "../constants";
import { useAirtimePurchase, useBeneficiaries } from "../hooks";
import { validatePhoneNumber } from "../utils";
import type { NetworkType, VtuBeneficiary } from "../types";

interface AirtimePurchaseSectionProps {
  walletBalance: number;
}

export function AirtimePurchaseSection({ walletBalance }: AirtimePurchaseSectionProps) {
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkType>("mtn");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");

  const { data: beneficiaries } = useBeneficiaries();
  const purchaseAirtimeMutation = useAirtimePurchase();

  const phoneValidation = validatePhoneNumber(phoneNumber);
  const actualAmount = selectedAmount || (parseFloat(customAmount) || 0);
  
  const canPurchase = phoneValidation.valid && 
    actualAmount >= 50 &&
    walletBalance >= actualAmount;

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
  };

  const handlePurchase = () => {
    if (!canPurchase) return;
    purchaseAirtimeMutation.mutate(
      { phoneNumber, amount: actualAmount, network: selectedNetwork },
      {
        onSuccess: () => {
          setSelectedAmount(null);
          setCustomAmount("");
          setPhoneNumber("");
        }
      }
    );
  };

  const handleBeneficiarySelect = (beneficiary: VtuBeneficiary) => {
    setPhoneNumber(beneficiary.phoneNumber);
    if (beneficiary.network) {
      setSelectedNetwork(beneficiary.network as NetworkType);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Select Airtime Amount
        </CardTitle>
        <CardDescription>Choose network and amount for airtime purchase</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <NetworkSelector 
          selectedNetwork={selectedNetwork}
          onNetworkChange={setSelectedNetwork}
          variant="tabs"
        />

        <div className="space-y-4">
          <Label>Select Amount</Label>
          <div className="grid grid-cols-4 gap-2">
            {AIRTIME_AMOUNTS.map((amount) => (
              <Button
                key={amount}
                variant={selectedAmount === amount ? "default" : "outline"}
                onClick={() => handleAmountSelect(amount)}
                className="w-full"
                data-testid={`button-airtime-amount-${amount}`}
              >
                ₦{amount.toLocaleString()}
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label>Or Enter Custom Amount</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
            <Input
              type="number"
              inputMode="numeric"
              placeholder="Enter amount"
              value={customAmount}
              onChange={(e) => handleCustomAmountChange(e.target.value)}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-", "."].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              className="pl-8"
              min={50}
              max={50000}
              step={1}
              data-testid="input-custom-airtime-amount"
            />
          </div>
          <p className="text-sm text-muted-foreground">Minimum: ₦50, Maximum: ₦50,000</p>
          {customAmount && (parseFloat(customAmount) < 50 || parseFloat(customAmount) > 50000) && (
            <p className="text-sm text-destructive">Amount must be between ₦50 and ₦50,000</p>
          )}
        </div>

        {actualAmount >= 50 && (
          <div className="space-y-4 pt-4 border-t">
            <PhoneInput
              value={phoneNumber}
              onChange={setPhoneNumber}
              selectedNetwork={selectedNetwork}
              beneficiaries={beneficiaries}
              onBeneficiarySelect={handleBeneficiarySelect}
              showBeneficiaryControls
            />

            <div className="p-4 rounded-md bg-muted/30">
              <div className="flex justify-between mb-2">
                <span className="text-muted-foreground">Airtime Amount:</span>
                <span className="font-bold">₦{actualAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Network:</span>
                <span className="capitalize">{selectedNetwork}</span>
              </div>
            </div>

            <div className="space-y-2">
              {walletBalance < actualAmount && (
                <div className="text-destructive text-sm flex items-center gap-2">
                  Insufficient wallet balance
                  <Link href="/wallet">
                    <Button variant="ghost" size="sm" className="p-0 h-auto underline text-primary">
                      Fund Wallet
                    </Button>
                  </Link>
                </div>
              )}

              <Button
                className="w-full"
                size="lg"
                onClick={handlePurchase}
                disabled={!canPurchase || purchaseAirtimeMutation.isPending}
                data-testid="button-purchase-airtime"
              >
                {purchaseAirtimeMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Phone className="h-4 w-4 mr-2" />
                )}
                Buy ₦{actualAmount.toLocaleString()} Airtime
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
