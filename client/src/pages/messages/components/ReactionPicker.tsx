import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { REACTION_OPTIONS } from "../types";

interface ReactionPickerProps {
  onSelect: (reaction: string) => void;
  onClose: () => void;
}

export function ReactionPicker({ onSelect, onClose }: ReactionPickerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="absolute z-50 bg-card border rounded-full shadow-lg p-2 flex items-center gap-1"
      data-testid="picker-reactions"
    >
      {REACTION_OPTIONS.map((reaction) => {
        const Icon = reaction.icon;
        return (
          <Button
            key={reaction.id}
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={() => {
              onSelect(reaction.id);
              onClose();
            }}
            data-testid={`button-reaction-${reaction.id}`}
          >
            <Icon className="h-4 w-4" />
          </Button>
        );
      })}
    </motion.div>
  );
}
