import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useBanks, useVerifyAccount, useWithdraw } from "../hooks";
import type { VerifiedAccount } from "../types";

export function WithdrawForm() {
  const { toast } = useToast();
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedBankCode, setSelectedBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [verifiedAccount, setVerifiedAccount] = useState<VerifiedAccount | null>(null);
  const [accountConfirmed, setAccountConfirmed] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  const { data: banks, isLoading: banksLoading } = useBanks();
  const verifyAccountMutation = useVerifyAccount();
  
  const resetForm = () => {
    setWithdrawAmount("");
    setSelectedBankCode("");
    setAccountNumber("");
    setVerifiedAccount(null);
    setAccountConfirmed(false);
    setVerificationError(null);
  };

  const withdrawMutation = useWithdraw(resetForm);

  useEffect(() => {
    if (accountNumber.length === 10 && selectedBankCode) {
      setVerifiedAccount(null);
      setAccountConfirmed(false);
      setVerificationError(null);
      verifyAccountMutation.mutate(
        { accountNumber, bankCode: selectedBankCode },
        {
          onSuccess: (data) => {
            setVerifiedAccount(data);
            setVerificationError(null);
            setAccountConfirmed(false);
          },
          onError: (error: Error) => {
            setVerifiedAccount(null);
            setVerificationError(error.message);
            setAccountConfirmed(false);
          },
        }
      );
    } else {
      setVerifiedAccount(null);
      setAccountConfirmed(false);
      setVerificationError(null);
    }
  }, [accountNumber, selectedBankCode]);

  const selectedBank = banks?.find(b => b.code === selectedBankCode);

  const handleAccountNumberChange = (value: string) => {
    const numericValue = value.replace(/\D/g, '').slice(0, 10);
    setAccountNumber(numericValue);
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < 500) {
      toast({
        title: "Invalid amount",
        description: "Minimum withdrawal is 500 NGN",
        variant: "destructive",
      });
      return;
    }
    if (!selectedBankCode || !selectedBank) {
      toast({
        title: "Missing information",
        description: "Please select a bank",
        variant: "destructive",
      });
      return;
    }
    if (!verifiedAccount) {
      toast({
        title: "Account not verified",
        description: "Please wait for account verification to complete",
        variant: "destructive",
      });
      return;
    }
    if (!accountConfirmed) {
      toast({
        title: "Account not confirmed",
        description: "Please confirm the account name before proceeding",
        variant: "destructive",
      });
      return;
    }
    withdrawMutation.mutate({ 
      amount: withdrawAmount, 
      bankName: selectedBank.name, 
      accountNumber: verifiedAccount.accountNumber, 
      accountName: verifiedAccount.accountName,
      bankCode: selectedBankCode,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Withdraw to Bank</CardTitle>
        <CardDescription>
          Transfer funds to your bank account (min 500 NGN)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="withdraw-amount">Amount (NGN)</Label>
          <Input
            id="withdraw-amount"
            type="number"
            inputMode="numeric"
            placeholder="Enter amount (min 500)"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            onKeyDown={(e) => {
              if (["e", "E", "+", "-", "."].includes(e.key)) {
                e.preventDefault();
              }
            }}
            min={500}
            step={1}
            data-testid="input-withdraw-amount"
          />
          {withdrawAmount && parseFloat(withdrawAmount) < 500 && (
            <p className="text-sm text-destructive">Minimum withdrawal is 500 NGN</p>
          )}
        </div>
        
        <div>
          <Label htmlFor="bank-select">Select Bank</Label>
          {banksLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <Select
              value={selectedBankCode}
              onValueChange={(value) => {
                setSelectedBankCode(value);
                setVerifiedAccount(null);
                setAccountConfirmed(false);
              }}
            >
              <SelectTrigger id="bank-select" data-testid="select-bank">
                <SelectValue placeholder="Choose your bank" />
              </SelectTrigger>
              <SelectContent>
                {banks?.map((bank) => (
                  <SelectItem key={bank.code} value={bank.code} data-testid={`bank-option-${bank.code}`}>
                    {bank.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div>
          <Label htmlFor="account-number">Account Number</Label>
          <Input
            id="account-number"
            placeholder="10 digit account number"
            value={accountNumber}
            onChange={(e) => handleAccountNumberChange(e.target.value)}
            maxLength={10}
            data-testid="input-account-number"
          />
          {accountNumber.length > 0 && accountNumber.length < 10 && (
            <p className="text-sm text-muted-foreground mt-1">
              {10 - accountNumber.length} more digit{10 - accountNumber.length !== 1 ? 's' : ''} needed
            </p>
          )}
        </div>

        {verifyAccountMutation.isPending && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg" data-testid="verification-loading">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Verifying account...</span>
          </div>
        )}

        {verificationError && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg" data-testid="verification-error">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{verificationError}</span>
          </div>
        )}

        {verifiedAccount && (
          <div className="space-y-3">
            <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg" data-testid="verified-account">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-700 dark:text-green-300">Account Verified</span>
              </div>
              <p className="text-lg font-semibold" data-testid="text-account-name">
                {verifiedAccount.accountName}
              </p>
              <p className="text-sm text-muted-foreground">
                {selectedBank?.name} - {verifiedAccount.accountNumber}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Checkbox
                id="confirm-account"
                checked={accountConfirmed}
                onCheckedChange={(checked) => setAccountConfirmed(checked === true)}
                data-testid="checkbox-confirm-account"
              />
              <Label htmlFor="confirm-account" className="text-sm cursor-pointer">
                I confirm this is the correct account for withdrawal
              </Label>
            </div>
          </div>
        )}

        <Button
          onClick={handleWithdraw}
          disabled={withdrawMutation.isPending || !verifiedAccount || !accountConfirmed}
          className="w-full"
          data-testid="button-withdraw"
        >
          {withdrawMutation.isPending ? "Processing..." : "Withdraw"}
        </Button>
      </CardContent>
    </Card>
  );
}
