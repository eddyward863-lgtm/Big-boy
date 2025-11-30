import { Badge } from "@/components/ui/badge";
import { QUICK_ACTIONS, NAVIGATE_ACTIONS } from "./constants";
import type { QuickAction } from "./types";

interface QuickActionsProps {
  onQuickAction: (action: QuickAction) => void;
  onNavigateAction: (path: string, label: string) => void;
}

export function QuickActions({ onQuickAction, onNavigateAction }: QuickActionsProps) {
  return (
    <>
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-2" data-testid="quick-actions-container">
          {QUICK_ACTIONS.map((action, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer text-xs py-1.5 px-2.5 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              onClick={() => onQuickAction(action)}
              data-testid={`quick-action-${index}`}
            >
              <action.icon className="h-3.5 w-3.5" />
              {action.label}
            </Badge>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-1" data-testid="navigate-actions-container">
          {NAVIGATE_ACTIONS.map((action, index) => (
            <Badge
              key={index}
              variant="outline"
              className="cursor-pointer text-xs py-1 px-2 flex items-center gap-1 whitespace-nowrap shrink-0"
              onClick={() => onNavigateAction(action.path, action.label)}
              data-testid={`nav-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <action.icon className="h-3 w-3" />
              {action.label}
            </Badge>
          ))}
        </div>
      </div>
    </>
  );
}
