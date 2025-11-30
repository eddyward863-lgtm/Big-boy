import { Card, CardContent } from "@/components/ui/card";
import { Wallet as WalletIcon } from "lucide-react";
import type { Wallet } from "../types";

interface BalanceCardProps {
  wallet: Wallet | undefined;
}

export function BalanceCard({ wallet }: BalanceCardProps) {
  return (
    <Card className="mb-8 bg-gradient-to-br from-primary/20 to-primary/5">
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <WalletIcon className="h-8 w-8 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground mb-1">Your Balance</p>
          <h2 className="text-4xl font-bold text-primary" data-testid="text-wallet-balance">
            {parseFloat(wallet?.balance || "0").toLocaleString()}
          </h2>
          {wallet?.escrowBalance && parseFloat(wallet.escrowBalance) > 0 && (
            <p className="text-sm text-muted-foreground mt-2">
              + {parseFloat(wallet.escrowBalance).toLocaleString()} in escrow
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
