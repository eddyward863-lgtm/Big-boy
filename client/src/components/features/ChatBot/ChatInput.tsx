import { Send, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuickActions } from "./QuickActions";
import { getPageName } from "./constants";
import type { QuickAction } from "./types";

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
  return (
    <div className="p-3 border-t bg-background/80 backdrop-blur-sm space-y-2">
      <QuickActions
        onQuickAction={onQuickAction}
        onNavigateAction={onNavigateAction}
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
