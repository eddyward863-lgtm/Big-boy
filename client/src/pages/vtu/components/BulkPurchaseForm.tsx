import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Signal, Phone, Send, Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { NetworkSelector } from "./NetworkSelector";
import { useVtuPlans, useBulkPurchase } from "../hooks";
import { parseBulkPhoneNumbers } from "../utils";
import type { NetworkType, BulkResult } from "../types";

interface BulkPurchaseFormProps {
  walletBalance: number;
}

export function BulkPurchaseForm({ walletBalance }: BulkPurchaseFormProps) {
  const [serviceType, setServiceType] = useState<"data" | "airtime">("data");
  const [network, setNetwork] = useState<NetworkType>("mtn");
  const [planId, setPlanId] = useState<string | null>(null);
  const [phoneNumbers, setPhoneNumbers] = useState("");
  const [airtimeAmount, setAirtimeAmount] = useState("");
  const [results, setResults] = useState<BulkResult[]>([]);

  const { data: plansData } = useVtuPlans(network);
  const bulkPurchaseMutation = useBulkPurchase();

  const plans = plansData?.plans || [];
  const selectedPlan = planId ? plans.find(p => p.id === planId) : null;
  const parsedNumbers = parseBulkPhoneNumbers(phoneNumbers);
  const amountPerNumber = serviceType === "data" 
    ? (selectedPlan?.sellingPrice || 0) 
    : (parseFloat(airtimeAmount) || 0);
  const totalAmount = parsedNumbers.length * amountPerNumber;

  const canPurchase = parsedNumbers.length > 0 &&
    parsedNumbers.length <= 50 &&
    (serviceType === "data" ? planId : parseFloat(airtimeAmount) >= 50) &&
    walletBalance >= totalAmount;

  const handlePurchase = () => {
    if (!canPurchase) return;

    bulkPurchaseMutation.mutate({
      serviceType,
      network,
      phoneNumbers: parsedNumbers,
      planId: serviceType === "data" ? planId ?? undefined : undefined,
      amount: serviceType === "airtime" ? parseFloat(airtimeAmount) : undefined,
    }, {
      onSuccess: (data) => {
        setResults(data);
      }
    });
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Bulk Purchase
            </CardTitle>
            <CardDescription>Send data or airtime to multiple numbers at once</CardDescription>
          </div>
          <Badge variant="secondary">Max 50 numbers per batch</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Service Type</Label>
            <div className="flex gap-2">
              <Button
                variant={serviceType === "data" ? "default" : "outline"}
                onClick={() => setServiceType("data")}
                className="flex-1"
                data-testid="button-bulk-type-data"
              >
                <Signal className="h-4 w-4 mr-2" />
                Data
              </Button>
              <Button
                variant={serviceType === "airtime" ? "default" : "outline"}
                onClick={() => setServiceType("airtime")}
                className="flex-1"
                data-testid="button-bulk-type-airtime"
              >
                <Phone className="h-4 w-4 mr-2" />
                Airtime
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Network</Label>
            <NetworkSelector
              selectedNetwork={network}
              onNetworkChange={(n) => {
                setNetwork(n);
                setPlanId(null);
              }}
              variant="buttons"
              size="sm"
            />
          </div>
        </div>

        {serviceType === "data" ? (
          <div className="space-y-2">
            <Label>Select Data Plan</Label>
            <Select value={planId || ""} onValueChange={setPlanId}>
              <SelectTrigger data-testid="select-bulk-plan">
                <SelectValue placeholder="Choose a data plan" />
              </SelectTrigger>
              <SelectContent>
                {plans.slice(0, 20).map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    <div className="flex justify-between items-center w-full gap-4">
                      <span>{plan.dataAmount} - {plan.validity}</span>
                      <span className="font-bold">₦{plan.sellingPrice.toLocaleString()}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedPlan && (
              <div className="p-3 rounded-md bg-muted/50 text-sm">
                <div className="flex justify-between">
                  <span>Selected:</span>
                  <span className="font-medium">{selectedPlan.dataAmount} - {selectedPlan.validity}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Price per number:</span>
                  <span>₦{selectedPlan.sellingPrice.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <Label>Airtime Amount (per number)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">₦</span>
              <Input
                type="number"
                inputMode="numeric"
                placeholder="100"
                value={airtimeAmount}
                onChange={(e) => setAirtimeAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (["e", "E", "+", "-", "."].includes(e.key)) {
                    e.preventDefault();
                  }
                }}
                className="pl-8"
                min={50}
                max={50000}
                step={1}
                data-testid="input-bulk-airtime-amount"
              />
            </div>
            {airtimeAmount && (parseFloat(airtimeAmount) < 50 || parseFloat(airtimeAmount) > 50000) && (
              <p className="text-sm text-destructive">Amount must be between ₦50 and ₦50,000</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label>Phone Numbers</Label>
          <Textarea
            placeholder="Enter phone numbers (one per line, or comma/semicolon separated)&#10;Example:&#10;08012345678&#10;09087654321&#10;07098765432"
            value={phoneNumbers}
            onChange={(e) => setPhoneNumbers(e.target.value)}
            rows={6}
            data-testid="textarea-bulk-phone-numbers"
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{parsedNumbers.length} valid numbers detected</span>
            <span>Supports CSV format: paste from Excel/Google Sheets</span>
          </div>
        </div>

        {parsedNumbers.length > 0 && amountPerNumber >= 50 && (
          <div className="p-4 rounded-md bg-muted/30 space-y-2">
            <div className="flex justify-between">
              <span>Numbers to process:</span>
              <span className="font-medium">{parsedNumbers.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Amount per number:</span>
              <span className="font-medium">₦{amountPerNumber.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total Amount:</span>
              <span>₦{totalAmount.toLocaleString()}</span>
            </div>
            {walletBalance < totalAmount && (
              <div className="text-destructive text-sm flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                Insufficient wallet balance
              </div>
            )}
          </div>
        )}

        <Button
          onClick={handlePurchase}
          disabled={!canPurchase || bulkPurchaseMutation.isPending}
          className="w-full"
          size="lg"
          data-testid="button-bulk-purchase"
        >
          {bulkPurchaseMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Send className="h-4 w-4 mr-2" />
          )}
          Process Bulk Purchase
        </Button>

        {results.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Results</h4>
              <Button variant="ghost" size="sm" onClick={() => setResults([])}>
                Clear
              </Button>
            </div>
            <div className="max-h-[300px] overflow-y-auto space-y-2">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-md flex items-center justify-between ${
                    result.status === "success" 
                      ? "bg-green-500/10 border border-green-500/20" 
                      : "bg-red-500/10 border border-red-500/20"
                  }`}
                  data-testid={`bulk-result-${index}`}
                >
                  <div className="flex items-center gap-2">
                    {result.status === "success" ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="font-mono text-sm">{result.phoneNumber}</span>
                  </div>
                  <div className="text-sm text-right">
                    {result.status === "success" ? (
                      <span className="text-green-600">{result.message}</span>
                    ) : (
                      <span className="text-red-600">{result.message}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
