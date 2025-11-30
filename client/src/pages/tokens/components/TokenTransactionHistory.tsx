import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Coins, 
  Gamepad2, 
  Trophy, 
  XCircle, 
  Gift, 
  Phone, 
  Wallet2, 
  Plus, 
  Minus,
  Sparkles 
} from "lucide-react";
import { useTokenTransactions, type TokenTransaction } from "../hooks/useTokens";
import { formatDistanceToNow } from "date-fns";

const getTransactionIcon = (type: string) => {
  switch (type) {
    case 'deposit': return <Coins className="h-4 w-4" />;
    case 'game_stake': return <Gamepad2 className="h-4 w-4" />;
    case 'game_win': return <Trophy className="h-4 w-4" />;
    case 'game_loss': return <XCircle className="h-4 w-4" />;
    case 'gift_sent': return <Gift className="h-4 w-4" />;
    case 'gift_received': return <Gift className="h-4 w-4" />;
    case 'vtu_purchase': return <Phone className="h-4 w-4" />;
    case 'cashout': return <Wallet2 className="h-4 w-4" />;
    case 'bonus': return <Sparkles className="h-4 w-4" />;
    case 'admin_credit': return <Plus className="h-4 w-4" />;
    case 'admin_debit': return <Minus className="h-4 w-4" />;
    default: return <Coins className="h-4 w-4" />;
  }
};

const getTransactionColor = (type: string, amount: number) => {
  if (amount > 0) return "text-green-500";
  if (amount < 0) return "text-red-500";
  return "text-muted-foreground";
};

const formatTransactionType = (type: string) => {
  return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

function TransactionRow({ transaction }: { transaction: TokenTransaction }) {
  const isPositive = transaction.amount > 0;
  
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-full ${isPositive ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
          {getTransactionIcon(transaction.type)}
        </div>
        <div>
          <p className="font-medium text-sm">{transaction.description || formatTransactionType(transaction.type)}</p>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(transaction.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-bold ${getTransactionColor(transaction.type, transaction.amount)}`}>
          {isPositive ? '+' : ''}{transaction.amount.toLocaleString()}
        </p>
        <p className="text-xs text-muted-foreground">
          Balance: {transaction.balanceAfter.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

export function TokenTransactionHistory() {
  const { data: transactions, isLoading } = useTokenTransactions();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 py-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-lg">Transaction History</CardTitle>
        <Badge variant="secondary" className="text-xs">
          {transactions?.length ?? 0} transactions
        </Badge>
      </CardHeader>
      <CardContent>
        {!transactions || transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Coins className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No transactions yet</p>
            <p className="text-sm">Your token activity will appear here</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            {transactions.map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} />
            ))}
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
