import { Timer } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DisappearingMessageSetting } from "@shared/schema";
import { DISAPPEARING_DURATIONS } from "../types";

interface DisappearingMessagesSettingsProps {
  userId: string;
  currentSetting?: DisappearingMessageSetting;
  onUpdate: (duration: number) => void;
}

export function DisappearingMessagesSettings({
  userId,
  currentSetting,
  onUpdate
}: DisappearingMessagesSettingsProps) {
  const currentValue = currentSetting?.duration?.toString() || "0";
  
  return (
    <div className="flex items-center justify-between gap-2 p-3 bg-muted/50 rounded-lg" data-testid="settings-disappearing">
      <div className="flex items-center gap-2">
        <Timer className="h-4 w-4 text-muted-foreground" />
        <div>
          <p className="text-sm font-medium">Disappearing messages</p>
          <p className="text-xs text-muted-foreground">Messages will auto-delete</p>
        </div>
      </div>
      <Select 
        value={currentValue} 
        onValueChange={(val) => onUpdate(parseInt(val))}
      >
        <SelectTrigger className="w-[120px]" data-testid="select-disappearing-duration">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DISAPPEARING_DURATIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
