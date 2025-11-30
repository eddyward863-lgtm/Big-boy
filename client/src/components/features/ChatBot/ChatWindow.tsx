import { forwardRef } from "react";
import { Clock, AlertTriangle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChatMessage } from "./ChatMessage";
import type { Message } from "./types";

interface LoadingIndicatorProps {
  loadingTime: number;
}

function LoadingIndicator({ loadingTime }: LoadingIndicatorProps) {
  return (
    <div className="flex justify-start" data-testid="loading-indicator">
      <div className="bg-muted/80 backdrop-blur-sm rounded-lg p-3">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-primary animate-bounce"></span>
              <span 
                className="h-2 w-2 rounded-full bg-primary animate-bounce" 
                style={{ animationDelay: "0.15s" }}
              ></span>
              <span 
                className="h-2 w-2 rounded-full bg-primary animate-bounce" 
                style={{ animationDelay: "0.3s" }}
              ></span>
            </div>
            <span className="text-xs text-muted-foreground">Thinking...</span>
          </div>
          {loadingTime >= 2 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                {loadingTime}s - {loadingTime < 5 ? "Almost there..." : loadingTime < 10 ? "Still working on it..." : "Taking a bit longer..."}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface PaymentWarningProps {
  show: boolean;
}

function PaymentWarning({ show }: PaymentWarningProps) {
  if (!show) return null;
  
  return (
    <Alert variant="destructive" className="m-3 mb-0">
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="text-xs">
        PAYMENT WARNING: Only pay through app escrow! Outside payments = scam risk. We are not responsible!
      </AlertDescription>
    </Alert>
  );
}

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  loadingTime: number;
  showPaymentWarning: boolean;
  onDeleteMessage: (messageId: string) => void;
}

export const ChatWindow = forwardRef<HTMLDivElement, ChatWindowProps>(
  function ChatWindow({ messages, isLoading, loadingTime, showPaymentWarning, onDeleteMessage }, ref) {
    return (
      <>
        <PaymentWarning show={showPaymentWarning} />
        <ScrollArea className="flex-1 p-3 bg-background/50 backdrop-blur-sm" ref={ref}>
          <div className="space-y-3">
            {messages.map((message, index) => (
              <ChatMessage
                key={message.id}
                message={message}
                index={index}
                onDelete={onDeleteMessage}
              />
            ))}
            {isLoading && <LoadingIndicator loadingTime={loadingTime} />}
          </div>
        </ScrollArea>
      </>
    );
  }
);
