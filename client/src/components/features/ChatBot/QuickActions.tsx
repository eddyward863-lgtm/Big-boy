import { Badge } from "@/components/ui/badge";
import { QUICK_ACTIONS, NAVIGATE_ACTIONS, QUICK_NAV_ACTIONS } from "./constants";
import { motion } from "framer-motion";
import type { QuickAction } from "./types";

interface QuickActionsProps {
  location?: string;
  onQuickAction: (action: QuickAction) => void;
  onNavigateAction: (path: string, label: string) => void;
}

export function QuickActions({ location, onQuickAction, onNavigateAction }: QuickActionsProps) {
  const handleQuickNavClick = (action: typeof QUICK_NAV_ACTIONS[0]) => {
    if (action.contextAware && action.label === "Contact Seller") {
      if (location?.startsWith("/products/") || location?.startsWith("/the-plug")) {
        onNavigateAction("/messages", "Contact Seller");
      } else {
        onNavigateAction(action.path, action.label);
      }
    } else if (action.contextAware && action.label === "Track Order") {
      onNavigateAction("/orders", "Track Order");
    } else {
      onNavigateAction(action.path, action.label);
    }
  };

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-1" data-testid="quick-nav-actions-container">
          {QUICK_NAV_ACTIONS.map((action, index) => (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Badge
                variant="default"
                className="cursor-pointer text-xs py-1.5 px-3 flex items-center gap-1.5 whitespace-nowrap shrink-0 bg-primary/90"
                onClick={() => handleQuickNavClick(action)}
                data-testid={`quick-nav-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <action.icon className="h-3.5 w-3.5" />
                {action.label}
              </Badge>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-1" data-testid="quick-actions-container">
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
    </div>
  );
}
