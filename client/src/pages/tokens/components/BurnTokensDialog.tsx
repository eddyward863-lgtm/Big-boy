import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useBurnTokens, useTokenWallet } from "../hooks/useTokens";
import { Flame, AlertTriangle } from "lucide-react";

interface BurnTokensDialogProps {
  trigger?: React.ReactNode;
}

export function BurnTokensDialog({ trigger }: BurnTokensDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [confirmText, setConfirmText] = useState("");
  
  const { toast } = useToast();
  const { data: wallet } = useTokenWallet();
  const burnMutation = useBurnTokens();

  const numAmount = parseInt(amount) || 0;
  const canBurn = numAmount > 0 && numAmount <= (wallet?.balance || 0) && confirmText === "BURN";

  const handleBurn = async () => {
    if (!canBurn) return;
    
    try {
      const result = await burnMutation.mutateAsync({ 
        amount: numAmount, 
        reason: reason.trim() || undefined 
      });
      
      toast({
        title: "Tokens Burned",
        description: result.message,
      });
      
      setOpen(false);
      setAmount("");
      setReason("");
      setConfirmText("");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Burn Failed",
        description: error.message || "Failed to burn tokens",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="destructive" data-testid="button-burn-tokens">
            <Flame className="mr-2 h-4 w-4" />
            Burn Tokens
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            Burn Tokens
          </DialogTitle>
          <DialogDescription>
            Burning tokens removes them permanently from circulation. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="flex items-center gap-2 p-3 rounded-md bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-200">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm">
              This is a permanent action. Burned tokens cannot be recovered.
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="burn-amount">Amount to Burn</Label>
            <Input
              id="burn-amount"
              type="number"
              min={1}
              max={wallet?.balance || 0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              data-testid="input-burn-amount"
            />
            <p className="text-xs text-muted-foreground">
              Available: {wallet?.balance?.toLocaleString() || 0} tokens
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="burn-reason">Reason (Optional)</Label>
            <Textarea
              id="burn-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why are you burning these tokens?"
              maxLength={200}
              data-testid="input-burn-reason"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="confirm-burn">
              Type "BURN" to confirm
            </Label>
            <Input
              id="confirm-burn"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
              placeholder="BURN"
              data-testid="input-confirm-burn"
            />
          </div>
        </div>

        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => setOpen(false)}
            data-testid="button-cancel-burn"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleBurn}
            disabled={!canBurn || burnMutation.isPending}
            data-testid="button-confirm-burn"
          >
            {burnMutation.isPending ? (
              "Burning..."
            ) : (
              <>
                <Flame className="mr-2 h-4 w-4" />
                Burn {numAmount > 0 ? numAmount.toLocaleString() : ""} Tokens
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
