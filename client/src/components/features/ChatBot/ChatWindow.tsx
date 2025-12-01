import { forwardRef } from "react";
import { Clock, AlertTriangle, Bot } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChatMessage } from "./ChatMessage";
import { motion, AnimatePresence } from "framer-motion";
import type { Message } from "./types";

interface TypingIndicatorProps {
  loadingTime: number;
}

function TypingIndicator({ loadingTime }: TypingIndicatorProps) {
  const getStatusText = () => {
    if (loadingTime < 3) return "Thinking...";
    if (loadingTime < 7) return "Processing...";
    return "Almost done...";
  };

  const getTimeText = () => {
    if (loadingTime < 5) return "Generating response...";
    if (loadingTime < 10) return "Still working...";
    return "Complex query, please wait...";
  };

  return (
    <motion.div 
      className="flex justify-start"
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      data-testid="typing-indicator"
    >
      <div className="bg-muted/90 backdrop-blur-sm rounded-2xl rounded-tl-md p-3 shadow-sm border border-border/30 max-w-[200px]">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Bot className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{
                    y: [0, -6, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground font-medium">
              {getStatusText()}
            </span>
          </div>
          <AnimatePresence>
            {loadingTime >= 3 && (
              <motion.div 
                className="flex items-center gap-1.5 text-xs text-muted-foreground pl-8"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Clock className="h-3 w-3 flex-shrink-0" />
                <span>{loadingTime}s - {getTimeText()}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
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
            <AnimatePresence>
              {isLoading && <TypingIndicator loadingTime={loadingTime} />}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </>
    );
  }
);
