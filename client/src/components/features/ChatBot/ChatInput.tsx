import { useMemo } from "react";
import { Send, Mic, MicOff, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { QuickActions } from "./QuickActions";
import { getPageName, SUGGESTION_CHIPS, CONTEXT_SUGGESTION_CHIPS } from "./constants";
import { motion, AnimatePresence } from "framer-motion";
import type { QuickAction, SuggestionChip } from "./types";

interface SuggestionChipsProps {
  chips: SuggestionChip[];
  onChipClick: (message: string) => void;
  isLoading: boolean;
}

function SuggestionChips({ chips, onChipClick, isLoading }: SuggestionChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5 px-1">
        <Sparkles className="h-3 w-3 text-primary/70" />
        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">
          Suggested
        </span>
      </div>
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex gap-1.5 pb-1">
          <AnimatePresence mode="popLayout">
            {chips.slice(0, 4).map((chip, index) => (
              <motion.div
                key={chip.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: index * 0.05 }}
              >
                <Badge
                  variant="outline"
                  className="cursor-pointer text-[11px] py-1 px-2.5 whitespace-nowrap shrink-0 bg-primary/5 border-primary/20 hover:bg-primary/10 transition-colors"
                  onClick={() => !isLoading && onChipClick(chip.message)}
                  data-testid={`suggestion-chip-${index}`}
                >
                  {chip.label}
                </Badge>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  isLoading: boolean;
  isListening: boolean;
  location: string;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  onToggleVoice: () => void;
  onQuickAction: (action: QuickAction) => void;
  onNavigateAction: (path: string, label: string) => void;
}

export function ChatInput({
  input,
  setInput,
  isLoading,
  isListening,
  location,
  onSend,
  onKeyPress,
  onToggleVoice,
  onQuickAction,
  onNavigateAction,
}: ChatInputProps) {
  const suggestionChips = useMemo(() => {
    const contextChips = CONTEXT_SUGGESTION_CHIPS[location] || [];
    const defaultChips = SUGGESTION_CHIPS.slice(0, 3);
    return [...contextChips, ...defaultChips].slice(0, 4);
  }, [location]);

  const handleChipClick = (message: string) => {
    setInput(message);
    setTimeout(() => {
      onSend();
    }, 100);
  };

  return (
    <div className="p-3 border-t bg-background/80 backdrop-blur-sm space-y-2">
      <QuickActions
        location={location}
        onQuickAction={onQuickAction}
        onNavigateAction={onNavigateAction}
      />

      <SuggestionChips
        chips={suggestionChips}
        onChipClick={handleChipClick}
        isLoading={isLoading}
      />

      <div className="flex gap-2">
        <Input
          placeholder="Ask anything... (Pidgin or English)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={onKeyPress}
          disabled={isLoading}
          className="flex-1 bg-background/60 backdrop-blur-sm"
          data-testid="input-chatbot-message"
        />
        <Button
          size="icon"
          variant={isListening ? "destructive" : "outline"}
          onClick={onToggleVoice}
          disabled={isLoading}
          className={isListening ? "animate-pulse" : ""}
          data-testid="button-voice-input"
          aria-label={isListening ? "Stop listening" : "Start voice input"}
        >
          {isListening ? (
            <MicOff className="h-4 w-4" />
          ) : (
            <Mic className="h-4 w-4" />
          )}
        </Button>
        <Button
          size="icon"
          onClick={onSend}
          disabled={isLoading || !input.trim()}
          data-testid="button-send-message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Currently on: {getPageName(location)}
      </p>
    </div>
  );
}
