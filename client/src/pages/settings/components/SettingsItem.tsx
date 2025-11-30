import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { LucideIcon } from "lucide-react";

interface SettingsItemProps {
  id: string;
  icon?: LucideIcon;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  testId?: string;
}

export function SettingsItem({
  id,
  icon: Icon,
  label,
  description,
  checked,
  onCheckedChange,
  disabled = false,
  testId,
}: SettingsItemProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1">
        <Label htmlFor={id} className="flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4" />}
          {label}
        </Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        data-testid={testId}
      />
    </div>
  );
}
