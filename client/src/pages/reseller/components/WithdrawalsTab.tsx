import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  TrendingUp, Wallet, Building, CreditCard, 
  ArrowDownToLine, Clock, History, AlertCircle, Loader2 
} from "lucide-react";
import { format } from "date-fns";
import { NIGERIAN_BANKS } from "../constants";
import { StatsCard } from "./StatsCard";
import { useResellerWithdrawals } from "../hooks";

export function WithdrawalsTab() {
  const {
    withdrawalData,
    withdrawalsLoading,
    withdrawalForm,
    createWithdrawalMutation,
  } = useResellerWithdrawals();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {withdrawalsLoading ? (
          Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))
        ) : (
          <>
            <StatsCard 
              title="Total Earnings" 
              value={`₦${(withdrawalData?.summary?.totalEarnings || 0).toLocaleString()}`}
              icon={TrendingUp}
            />
            <StatsCard 
              title="Available Balance" 
              value={`₦${(withdrawalData?.summary?.availableBalance || 0).toLocaleString()}`}
              icon={Wallet}
            />
            <StatsCard 
              title="Withdrawn" 
              value={`₦${(withdrawalData?.summary?.withdrawnAmount || 0).toLocaleString()}`}
              icon={ArrowDownToLine}
            />
            <StatsCard 
              title="Pending Withdrawals" 
              value={`₦${(withdrawalData?.summary?.pendingWithdrawals || 0).toLocaleString()}`}
              icon={Clock}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowDownToLine className="h-5 w-5" />
              Request Withdrawal
            </CardTitle>
            <CardDescription>
              Withdraw your earnings to your bank account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...withdrawalForm}>
              <form onSubmit={withdrawalForm.handleSubmit((data) => createWithdrawalMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={withdrawalForm.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (₦)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Enter amount" 
                          {...field} 
                          data-testid="input-withdrawal-amount"
                        />
                      </FormControl>
                      <FormMessage />
                      <p className="text-xs text-muted-foreground">
                        Minimum: ₦1,000 | Available: ₦{(withdrawalData?.summary?.availableBalance || 0).toLocaleString()}
                      </p>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={withdrawalForm.control}
                  name="bankName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Name</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-bank-name">
                            <SelectValue placeholder="Select your bank" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {NIGERIAN_BANKS.map((bank) => (
                            <SelectItem key={bank} value={bank}>
                              {bank}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={withdrawalForm.control}
                  name="accountNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="10-digit account number" 
                          maxLength={10}
                          {...field} 
                          data-testid="input-account-number"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={withdrawalForm.control}
                  name="accountName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Name on your bank account" 
                          {...field} 
                          data-testid="input-account-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="p-3 rounded-md bg-muted/50 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Withdrawals over ₦50,000 require admin approval
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createWithdrawalMutation.isPending || (withdrawalData?.summary?.availableBalance || 0) < 1000}
                  data-testid="button-submit-withdrawal"
                >
                  {createWithdrawalMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Request Withdrawal
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Withdrawal History
            </CardTitle>
            <CardDescription>
              Track your withdrawal requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {withdrawalsLoading ? (
              <div className="space-y-2">
                {Array(3).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : withdrawalData?.withdrawals && withdrawalData.withdrawals.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {withdrawalData.withdrawals.map((withdrawal) => (
                  <div 
                    key={withdrawal.id} 
                    className="p-3 rounded-md border bg-card"
                    data-testid={`card-withdrawal-${withdrawal.id}`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="font-medium">
                        ₦{parseFloat(withdrawal.amount).toLocaleString()}
                      </span>
                      <Badge 
                        variant={
                          withdrawal.status === "completed" ? "default" : 
                          withdrawal.status === "processing" ? "secondary" :
                          withdrawal.status === "cancelled" || withdrawal.status === "failed" ? "destructive" :
                          "outline"
                        }
                      >
                        {withdrawal.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <div className="flex items-center gap-2">
                        <Building className="h-3 w-3" />
                        {withdrawal.bankName}
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-3 w-3" />
                        {withdrawal.accountNumber} - {withdrawal.accountName}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        {withdrawal.createdAt ? format(new Date(withdrawal.createdAt), "MMM d, yyyy HH:mm") : "N/A"}
                      </div>
                      {withdrawal.adminNote && (
                        <div className="mt-2 p-2 rounded bg-muted text-xs">
                          <span className="font-medium">Note:</span> {withdrawal.adminNote}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No withdrawals yet</p>
                <p className="text-sm">Your withdrawal history will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
