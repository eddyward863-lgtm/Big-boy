import { Trash2 } from "lucide-react";
import type { Message } from "./types";
import { formatMessage } from "./constants";

interface ChatMessageProps {
  message: Message;
  index: number;
  onDelete: (messageId: string) => void;
}

export function ChatMessage({ message, index, onDelete }: ChatMessageProps) {
  return (
    <div
      className={`flex group items-start gap-1 ${message.role === "user" ? "justify-end" : "justify-start"}`}
      data-testid={`message-${message.role}-${index}`}
    >
      {message.role === "user" && (
        <button
          className="h-6 w-6 shrink-0 mt-1 flex items-center justify-center rounded-md hover:bg-muted invisible group-hover:visible"
          onClick={() => onDelete(message.id)}
          data-testid={`button-delete-message-${index}`}
          aria-label="Delete message"
        >
          <Trash2 className="h-3 w-3 text-muted-foreground" />
        </button>
      )}
      <div
        className={`max-w-[85%] rounded-lg p-3 ${
          message.role === "user"
            ? "bg-primary text-primary-foreground"
            : "bg-muted/80 backdrop-blur-sm"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap leading-relaxed">
          {formatMessage(message.content)}
        </p>
      </div>
    </div>
  );
}
