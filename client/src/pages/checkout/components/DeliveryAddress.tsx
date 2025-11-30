import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface DeliveryAddressFormProps {
  showAddressFields: boolean;
  deliveryLocation: string;
  onDeliveryLocationChange: (value: string) => void;
  deliveryAddress: string;
  onDeliveryAddressChange: (value: string) => void;
  deliveryNotes: string;
  onDeliveryNotesChange: (value: string) => void;
}

export function DeliveryAddressForm({
  showAddressFields,
  deliveryLocation,
  onDeliveryLocationChange,
  deliveryAddress,
  onDeliveryAddressChange,
  deliveryNotes,
  onDeliveryNotesChange,
}: DeliveryAddressFormProps) {
  return (
    <>
      {showAddressFields && (
        <div className="mt-4 space-y-4 p-4 bg-muted/50 rounded-md">
          <div className="space-y-2">
            <Label htmlFor="deliveryLocation">Delivery Location</Label>
            <Input
              id="deliveryLocation"
              value={deliveryLocation}
              onChange={(e) => onDeliveryLocationChange(e.target.value)}
              placeholder="e.g., Phase 2, School Gate, Yemkem"
              data-testid="input-delivery-location"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deliveryAddress">Delivery Address</Label>
            <Textarea
              id="deliveryAddress"
              value={deliveryAddress}
              onChange={(e) => onDeliveryAddressChange(e.target.value)}
              placeholder="Enter your full delivery address"
              className="resize-none"
              data-testid="input-delivery-address"
            />
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2">
        <Label htmlFor="deliveryNotes">Delivery Notes (Optional)</Label>
        <Textarea
          id="deliveryNotes"
          value={deliveryNotes}
          onChange={(e) => onDeliveryNotesChange(e.target.value)}
          placeholder="Any special instructions for the seller?"
          className="resize-none"
          data-testid="input-delivery-notes"
        />
      </div>
    </>
  );
}
