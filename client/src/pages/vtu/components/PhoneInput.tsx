import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, AlertCircle, CheckCircle, UserPlus, Smartphone } from "lucide-react";
import { NETWORKS } from "../constants";
import { detectNetwork, validatePhoneNumber } from "../utils";
import type { NetworkType, VtuBeneficiary, NetworkInfo } from "../types";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  selectedNetwork?: NetworkType;
  onNetworkDetected?: (network: NetworkInfo | null) => void;
  beneficiaries?: VtuBeneficiary[];
  onBeneficiarySelect?: (beneficiary: VtuBeneficiary) => void;
  onSaveBeneficiary?: () => void;
  showBeneficiaryControls?: boolean;
  label?: string;
  placeholder?: string;
}

export function PhoneInput({
  value,
  onChange,
  selectedNetwork,
  onNetworkDetected,
  beneficiaries,
  onBeneficiarySelect,
  onSaveBeneficiary,
  showBeneficiaryControls = false,
  label = "Phone Number",
  placeholder = "Enter phone number"
}: PhoneInputProps) {
  const [detectedNetwork, setDetectedNetwork] = useState<NetworkInfo | null>(null);
  const validation = validatePhoneNumber(value);

  useEffect(() => {
    const detected = detectNetwork(value);
    setDetectedNetwork(detected);
    if (onNetworkDetected) {
      onNetworkDetected(detected);
    }
  }, [value, onNetworkDetected]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericValue = e.target.value.replace(/\D/g, "").slice(0, 13);
    onChange(numericValue);
  };

  const networkMismatch = detectedNetwork && selectedNetwork && detectedNetwork.id !== selectedNetwork;
  const selectedNetworkInfo = selectedNetwork ? NETWORKS.find(n => n.id === selectedNetwork) : null;

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2">
        <Phone className="h-4 w-4" />
        {label}
      </Label>
      
      <div className="relative">
        <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="tel"
          placeholder={placeholder}
          value={value}
          onChange={handlePhoneChange}
          className={`pl-10 ${!validation.valid && value ? "border-destructive" : ""}`}
          data-testid="input-phone-number"
        />
        {validation.valid && (
          <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
        )}
      </div>

      {!validation.valid && validation.message && (
        <p className="text-sm text-destructive flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {validation.message}
        </p>
      )}

      {detectedNetwork && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-muted-foreground">Detected:</span>
          <Badge className={`${detectedNetwork.bgColor} ${detectedNetwork.textColor} border-0`}>
            {detectedNetwork.displayName}
          </Badge>
          {networkMismatch && selectedNetworkInfo && (
            <span className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              Selected {selectedNetworkInfo.displayName} plan
            </span>
          )}
        </div>
      )}

      {showBeneficiaryControls && (
        <div className="flex flex-wrap gap-2">
          {beneficiaries && beneficiaries.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {beneficiaries.slice(0, 3).map((b) => (
                <Button
                  key={b.id}
                  variant="outline"
                  size="sm"
                  onClick={() => onBeneficiarySelect?.(b)}
                  className="text-xs"
                  data-testid={`button-beneficiary-quick-${b.id}`}
                >
                  {b.name}
                </Button>
              ))}
            </div>
          )}
          {validation.valid && onSaveBeneficiary && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onSaveBeneficiary}
              className="text-xs"
              data-testid="button-save-beneficiary"
            >
              <UserPlus className="h-3 w-3 mr-1" />
              Save
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
