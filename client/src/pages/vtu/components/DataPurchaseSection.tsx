import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Signal, Zap, Loader2, UserPlus } from "lucide-react";
import { Link } from "wouter";
import { NetworkSelector } from "./NetworkSelector";
import { PlanSelector } from "./PlanSelector";
import { PhoneInput } from "./PhoneInput";
import { SavingsCalculator } from "./SavingsCalculator";
import { useVtuPlans, useDataPurchase, useBeneficiaries, useCreateBeneficiary } from "../hooks";
import { validatePhoneNumber, detectNetwork } from "../utils";
import type { NetworkType, VtuBeneficiary } from "../types";

interface DataPurchaseSectionProps {
  walletBalance: number;
}

export function DataPurchaseSection({ walletBalance }: DataPurchaseSectionProps) {
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkType>("mtn");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [showBeneficiaryDialog, setShowBeneficiaryDialog] = useState(false);
  const [newBeneficiaryName, setNewBeneficiaryName] = useState("");

  const { data: plansData, isLoading: plansLoading } = useVtuPlans(selectedNetwork);
  const { data: beneficiaries } = useBeneficiaries();
  const purchaseDataMutation = useDataPurchase();
  const createBeneficiaryMutation = useCreateBeneficiary();

  const plans = plansData?.plans || [];
  const discount = plansData?.discount;
  const selectedPlan = selectedPlanId ? plans.find(p => p.id === selectedPlanId) : null;
  const phoneValidation = validatePhoneNumber(phoneNumber);
  const detectedNetwork = detectNetwork(phoneNumber);

  const canPurchase = selectedPlan && 
    phoneValidation.valid && 
    walletBalance >= selectedPlan.sellingPrice;

  const handleNetworkChange = (network: NetworkType) => {
    setSelectedNetwork(network);
    setSelectedPlanId(null);
  };

  const handlePurchase = () => {
    if (!canPurchase || !selectedPlanId) return;
    purchaseDataMutation.mutate(
      { planId: selectedPlanId, phoneNumber },
      {
        onSuccess: () => {
          setSelectedPlanId(null);
          setPhoneNumber("");
        }
      }
    );
  };

  const handleSaveBeneficiary = () => {
    const network = detectedNetwork?.id || selectedNetwork;
    createBeneficiaryMutation.mutate(
      { name: newBeneficiaryName, phoneNumber, network },
      {
        onSuccess: () => {
          setShowBeneficiaryDialog(false);
          setNewBeneficiaryName("");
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
          <Signal className="h-5 w-5" />
          Select Network & Plan
        </CardTitle>
        <CardDescription>Choose your preferred network and data plan</CardDescription>
        {discount && (
          <div className="mt-3 p-3 rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
              <Zap className="h-4 w-4" />
              <span className="font-medium">{discount.description}</span>
            </div>
            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
              Average savings: {discount.averageSavings}
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <NetworkSelector 
          selectedNetwork={selectedNetwork}
          onNetworkChange={handleNetworkChange}
          variant="tabs"
        />

        <PlanSelector
          plans={plans}
          isLoading={plansLoading}
          selectedPlanId={selectedPlanId}
          onPlanSelect={setSelectedPlanId}
        />

        {selectedPlan && (
          <div className="space-y-4 pt-4 border-t">
            <PhoneInput
              value={phoneNumber}
              onChange={setPhoneNumber}
              selectedNetwork={selectedNetwork}
              beneficiaries={beneficiaries}
              onBeneficiarySelect={handleBeneficiarySelect}
              onSaveBeneficiary={() => setShowBeneficiaryDialog(true)}
              showBeneficiaryControls
            />

            <SavingsCalculator
              marketPrice={selectedPlan.marketPrice}
              sellingPrice={selectedPlan.sellingPrice}
            />

            <div className="space-y-2">
              {walletBalance < selectedPlan.sellingPrice && (
                <div className="text-destructive text-sm flex items-center gap-2">
                  Insufficient wallet balance
                  <Link href="/wallet">
                    <Button variant="ghost" size="sm" className="p-0 h-auto">
                      Fund Wallet
                    </Button>
                  </Link>
                </div>
              )}

              <Button
                className="w-full"
                size="lg"
                onClick={handlePurchase}
                disabled={!canPurchase || purchaseDataMutation.isPending}
                data-testid="button-purchase-data"
              >
                {purchaseDataMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Buy {selectedPlan.dataAmount} for ₦{selectedPlan.sellingPrice.toLocaleString()}
              </Button>
            </div>
          </div>
        )}

        <Dialog open={showBeneficiaryDialog} onOpenChange={setShowBeneficiaryDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Beneficiary</DialogTitle>
              <DialogDescription>Save this number for quick access</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={newBeneficiaryName}
                  onChange={(e) => setNewBeneficiaryName(e.target.value)}
                  placeholder="e.g., Mom, John"
                  data-testid="input-beneficiary-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input value={phoneNumber} disabled />
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={handleSaveBeneficiary}
                disabled={!newBeneficiaryName.trim() || createBeneficiaryMutation.isPending}
                data-testid="button-save-beneficiary-confirm"
              >
                {createBeneficiaryMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <UserPlus className="h-4 w-4 mr-2" />
                )}
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
