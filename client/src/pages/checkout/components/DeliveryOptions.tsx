import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Truck, Users, MapPin } from "lucide-react";
import type { DeliveryMethod } from "../types";
import { DeliveryAddressForm } from "./DeliveryAddress";

interface DeliveryOptionsProps {
  deliveryMethod: DeliveryMethod;
  onDeliveryMethodChange: (method: DeliveryMethod) => void;
  deliveryLocation: string;
  onDeliveryLocationChange: (value: string) => void;
  deliveryAddress: string;
  onDeliveryAddressChange: (value: string) => void;
  deliveryNotes: string;
  onDeliveryNotesChange: (value: string) => void;
}

export function DeliveryOptions({
  deliveryMethod,
  onDeliveryMethodChange,
  deliveryLocation,
  onDeliveryLocationChange,
  deliveryAddress,
  onDeliveryAddressChange,
  deliveryNotes,
  onDeliveryNotesChange,
}: DeliveryOptionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Delivery Method
        </CardTitle>
        <CardDescription>Choose how you want to receive your items</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={deliveryMethod}
          onValueChange={(v) => onDeliveryMethodChange(v as DeliveryMethod)}
          className="space-y-3"
        >
          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem
              value="campus_meetup"
              id="campus_meetup"
              data-testid="radio-campus-meetup"
            />
            <Label htmlFor="campus_meetup" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Campus Meetup</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Meet the seller at a convenient location on campus
              </p>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem value="pickup" id="pickup" data-testid="radio-pickup" />
            <Label htmlFor="pickup" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Pickup from Seller</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Pick up the item from the seller's location
              </p>
            </Label>
          </div>

          <div className="flex items-center space-x-3 rounded-md border p-4 hover-elevate">
            <RadioGroupItem
              value="seller_delivery"
              id="seller_delivery"
              data-testid="radio-delivery"
            />
            <Label htmlFor="seller_delivery" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Delivery to Me</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Seller delivers to your specified location
              </p>
            </Label>
          </div>
        </RadioGroup>

        <DeliveryAddressForm
          showAddressFields={deliveryMethod === "seller_delivery"}
          deliveryLocation={deliveryLocation}
          onDeliveryLocationChange={onDeliveryLocationChange}
          deliveryAddress={deliveryAddress}
          onDeliveryAddressChange={onDeliveryAddressChange}
          deliveryNotes={deliveryNotes}
          onDeliveryNotesChange={onDeliveryNotesChange}
        />
      </CardContent>
    </Card>
  );
}
