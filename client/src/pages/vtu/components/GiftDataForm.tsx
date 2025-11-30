import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Gift, Loader2 } from "lucide-react";
import { NetworkSelector } from "./NetworkSelector";
import { PhoneInput } from "./PhoneInput";
import { useVtuPlans, useSendGift } from "../hooks";
import { validatePhoneNumber } from "../utils";
import type { NetworkType } from "../types";

interface GiftDataFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GiftDataForm({ open, onOpenChange }: GiftDataFormProps) {
  const [network, setNetwork] = useState<NetworkType>("mtn");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [planId, setPlanId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const { data: plansData } = useVtuPlans(network, open);
  const sendGiftMutation = useSendGift();

  const plans = plansData?.plans || [];
  const selectedPlan = planId ? plans.find(p => p.id === planId) : null;
  const phoneValidation = validatePhoneNumber(recipientPhone);

  const canSendGift = phoneValidation.valid && planId;

  const resetForm = () => {
    setRecipientPhone("");
    setPlanId(null);
    setMessage("");
  };

  const handleSubmit = () => {
    if (!canSendGift || !planId) return;

    sendGiftMutation.mutate({
      recipientPhone,
      planId,
      network,
      message: message || undefined,
    }, {
      onSuccess: () => {
        resetForm();
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button data-testid="button-send-gift">
          <Gift className="h-4 w-4 mr-2" />
          Send Gift
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Send Data Gift</DialogTitle>
          <DialogDescription>Gift data to a friend or family member</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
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

          <PhoneInput
            value={recipientPhone}
            onChange={setRecipientPhone}
            selectedNetwork={network}
            label="Recipient Phone"
            placeholder="Enter recipient's phone number"
          />

          <div className="space-y-2">
            <Label>Data Plan</Label>
            <Select value={planId || ""} onValueChange={setPlanId}>
              <SelectTrigger data-testid="select-gift-plan">
                <SelectValue placeholder="Select a plan to gift" />
              </SelectTrigger>
              <SelectContent>
                {plans.slice(0, 15).map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>
                    {plan.dataAmount} - {plan.validity} - ₦{plan.sellingPrice.toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Message (Optional)</Label>
            <Textarea
              placeholder="Add a personal message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              data-testid="textarea-gift-message"
            />
          </div>

          {selectedPlan && (
            <div className="p-3 rounded-md bg-muted/50 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan:</span>
                <span className="font-medium">{selectedPlan.dataAmount} - {selectedPlan.validity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cost:</span>
                <span className="font-bold text-primary">₦{selectedPlan.sellingPrice.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button 
            onClick={handleSubmit}
            disabled={!canSendGift || sendGiftMutation.isPending}
            data-testid="button-confirm-gift"
          >
            {sendGiftMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Gift className="h-4 w-4 mr-2" />
            )}
            Send Gift
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
