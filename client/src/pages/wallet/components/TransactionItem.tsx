import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Clock, CheckCircle, XCircle } from "lucide-react";
import { format } from "date-fns";
import type { Transaction } from "../types";

interface TransactionItemProps {
  transaction: Transaction;
}

function getTransactionIcon(type: string) {
  switch (type) {
    case "deposit":
    case "welcome_bonus":
    case "referral_bonus":
    case "sale":
    case "escrow_release":
      return <ArrowDownLeft className="h-4 w-4 text-green-500" />;
    case "withdrawal":
    case "purchase":
    case "boost_payment":
    case "escrow_hold":
      return <ArrowUpRight className="h-4 w-4 text-red-500" />;
    default:
      return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "completed":
      return <Badge variant="default" className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Completed</Badge>;
    case "pending":
      return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    case "manual_review":
      return <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"><Clock className="h-3 w-3 mr-1" />Processing</Badge>;
    case "failed":
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function formatAmount(amount: string, type: string) {
  const isCredit = ["deposit", "welcome_bonus", "referral_bonus", "sale", "escrow_release", "refund"].includes(type);
  return (
    <span className={isCredit ? "text-green-600" : "text-red-600"}>
      {isCredit ? "+" : "-"}{parseFloat(amount).toLocaleString()}
    </span>
  );
}

export function TransactionItem({ transaction: tx }: TransactionItemProps) {
  return (
    <div
      className="flex items-center justify-between p-4 border rounded-lg"
      data-testid={`transaction-${tx.id}`}
    >
      <div className="flex items-center gap-4">
        <div className="rounded-full bg-muted p-2">
          {getTransactionIcon(tx.type)}
        </div>
        <div>
          <p className="font-medium capitalize">
            {tx.type.replace(/_/g, " ")}
          </p>
          <p className="text-sm text-muted-foreground">
            {tx.description || format(new Date(tx.createdAt!), "MMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-semibold">
          {formatAmount(tx.amount, tx.type)}
        </p>
        {getStatusBadge(tx.status || "completed")}
      </div>
    </div>
  );
}
