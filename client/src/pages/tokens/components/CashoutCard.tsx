import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Wallet2, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  Banknote,
  Info,
  History
} from "lucide-react";
import { useCashoutInfo, useRequestCashout, useCashoutHistory, useTokenWallet, type CashoutHistoryItem } from "../hooks/useTokens";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

const NIGERIAN_BANKS = [
  "Access Bank",
  "Citibank Nigeria",
  "Ecobank Nigeria",
  "Fidelity Bank",
  "First Bank of Nigeria",
  "First City Monument Bank (FCMB)",
  "Globus Bank",
  "Guaranty Trust Bank (GTBank)",
  "Heritage Bank",
  "Keystone Bank",
  "Kuda Bank",
  "Moniepoint MFB",
  "Opay",
  "PalmPay",
  "Parallex Bank",
  "Polaris Bank",
  "Providus Bank",
  "Stanbic IBTC Bank",
  "Standard Chartered Bank",
  "Sterling Bank",
  "SunTrust Bank",
  "Titan Trust Bank",
  "Union Bank of Nigeria",
  "United Bank for Africa (UBA)",
  "Unity Bank",
  "Wema Bank",
  "Zenith Bank",
];

const MINIMUM_CASHOUT = 50000;
const TOKEN_TO_NAIRA = 0.1;

function getStatusBadge(status: string) {
  switch (status) {
    case "pending":
      return (
        <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    case "processing":
      return (
        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">
          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
          Processing
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="secondary" className="bg-green-500/10 text-green-600">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Completed
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="secondary" className="bg-red-500/10 text-red-600">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function CashoutHistoryList({ cashouts }: { cashouts: CashoutHistoryItem[] }) {
  if (cashouts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <History className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>No cashout history yet</p>
        <p className="text-sm">Your cashout requests will appear here</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[300px]">
      <div className="space-y-3">
        {cashouts.map((cashout) => (
          <div
            key={cashout.id}
            className="p-3 rounded-lg border bg-muted/30"
            data-testid={`cashout-history-${cashout.id}`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <p className="font-medium">
                  {cashout.tokenAmount.toLocaleString()} tokens
                </p>
                <p className="text-sm text-green-600 font-medium">
                  N{parseFloat(cashout.nairaAmount).toLocaleString()}
                </p>
              </div>
              {getStatusBadge(cashout.status)}
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>{cashout.bankName} - {cashout.accountNumber}</p>
              <p>{cashout.accountName}</p>
              <p>
                Requested {formatDistanceToNow(new Date(cashout.requestedAt), { addSuffix: true })}
              </p>
              {cashout.adminNote && (
                <p className="text-yellow-600 mt-1">
                  Note: {cashout.adminNote}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

export function CashoutCard() {
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [tokenAmount, setTokenAmount] = useState<number>(MINIMUM_CASHOUT);
  const [showHistory, setShowHistory] = useState(false);

  const { toast } = useToast();
  const { data: wallet, isLoading: walletLoading } = useTokenWallet();
  const { data: cashoutInfo, isLoading: infoLoading } = useCashoutInfo();
  const { data: cashoutHistory, isLoading: historyLoading } = useCashoutHistory();
  const requestCashoutMutation = useRequestCashout();

  const isLoading = walletLoading || infoLoading;
  const balance = wallet?.balance || 0;
  const canCashout = balance >= MINIMUM_CASHOUT;
  const nairaAmount = tokenAmount * TOKEN_TO_NAIRA;

  const isValidAccountNumber = accountNumber.length === 10 && /^\d+$/.test(accountNumber);
  const isFormValid = bankName && isValidAccountNumber && accountName.trim() && tokenAmount >= MINIMUM_CASHOUT && tokenAmount <= balance;

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast({
        variant: "destructive",
        title: "Invalid Form",
        description: "Please fill in all fields correctly",
      });
      return;
    }

    try {
      await requestCashoutMutation.mutateAsync({
        tokenAmount,
        bankName,
        accountNumber,
        accountName: accountName.trim(),
      });

      toast({
        title: "Cashout Request Submitted!",
        description: `Your request for ${tokenAmount.toLocaleString()} tokens (N${nairaAmount.toLocaleString()}) has been submitted for review.`,
      });

      setBankName("");
      setAccountNumber("");
      setAccountName("");
      setTokenAmount(MINIMUM_CASHOUT);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Cashout Failed",
        description: error.message || "Please try again later",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-10 w-full mb-2" />
          <Skeleton className="h-10 w-full mb-2" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wallet2 className="h-5 w-5 text-green-600" />
              Cashout Tokens
            </CardTitle>
            <CardDescription>
              Convert your tokens to Naira
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHistory(!showHistory)}
            data-testid="button-toggle-history"
          >
            <History className="h-4 w-4 mr-1" />
            {showHistory ? "Request" : "History"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {showHistory ? (
          historyLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : (
            <CashoutHistoryList cashouts={cashoutHistory || []} />
          )
        ) : (
          <>
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-lg p-4 border border-green-500/20">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">Your Token Balance</p>
                <p className="text-3xl font-bold text-green-600" data-testid="text-cashout-balance">
                  {balance.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">
                  = N{(balance * TOKEN_TO_NAIRA).toLocaleString()}
                </p>
              </div>
            </div>

            {!canCashout ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Minimum cashout is {MINIMUM_CASHOUT.toLocaleString()} tokens. You need {(MINIMUM_CASHOUT - balance).toLocaleString()} more tokens.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Cashout Information</span>
                  </div>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-6">
                    <li>Conversion Rate: 10 tokens = N1</li>
                    <li>Minimum Cashout: {MINIMUM_CASHOUT.toLocaleString()} tokens</li>
                    <li>Processing Time: 1-3 business days</li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tokenAmount">Token Amount</Label>
                  <Input
                    id="tokenAmount"
                    type="number"
                    inputMode="numeric"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(Math.max(MINIMUM_CASHOUT, Math.min(balance, parseInt(e.target.value) || MINIMUM_CASHOUT)))}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-", "."].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    min={MINIMUM_CASHOUT}
                    max={balance}
                    step={1}
                    data-testid="input-token-amount"
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">You will receive:</span>
                    <span className="font-bold text-green-600 flex items-center gap-1">
                      <Banknote className="h-4 w-4" />
                      N{nairaAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Select value={bankName} onValueChange={setBankName}>
                    <SelectTrigger id="bankName" data-testid="select-bank-name">
                      <SelectValue placeholder="Select your bank" />
                    </SelectTrigger>
                    <SelectContent>
                      {NIGERIAN_BANKS.map((bank) => (
                        <SelectItem key={bank} value={bank}>
                          {bank}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Account Number</Label>
                  <Input
                    id="accountNumber"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    placeholder="10-digit account number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    data-testid="input-account-number"
                  />
                  {accountNumber && !isValidAccountNumber && (
                    <p className="text-xs text-destructive">Account number must be exactly 10 digits</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accountName">Account Name</Label>
                  <Input
                    id="accountName"
                    type="text"
                    placeholder="Account holder's name"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    data-testid="input-account-name"
                  />
                </div>

                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tokens to Cashout</span>
                    <span className="font-medium">{tokenAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-center text-muted-foreground">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Amount to Receive</span>
                    <span className="font-bold text-lg text-green-600">N{nairaAmount.toLocaleString()}</span>
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={!isFormValid || requestCashoutMutation.isPending}
                  className="w-full"
                  size="lg"
                  data-testid="button-request-cashout"
                >
                  {requestCashoutMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Wallet2 className="mr-2 h-4 w-4" />
                      Request Cashout
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Cashout requests are reviewed manually and processed within 1-3 business days
                </p>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
