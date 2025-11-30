import { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, Loader2 } from "lucide-react";
import type { Message } from "@shared/schema";
import type { ReactionWithUser } from "../types";
import { MessageBubble } from "./MessageBubble";
import { DateSeparator } from "./DateSeparator";
import { TypingIndicator } from "./TypingIndicator";
import { EmptyMessagesState } from "./EmptyState";

interface ChatWindowProps {
  messagesLoading: boolean;
  groupedMessages: Array<{ type: "separator"; date: Date } | { type: "message"; message: Message; showTail: boolean }>;
  hasMoreMessages: boolean;
  isLoadingMore: boolean;
  isTyping: boolean;
  currentUserId: string | undefined;
  messageReactionsMap: Record<string, ReactionWithUser[]>;
  selectedUserName: string | undefined;
  onLoadMoreMessages: () => void;
  onAddReaction: (messageId: string, reaction: string) => void;
  onRemoveReaction: (messageId: string) => void;
  onCopyMessage: (content: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onImageClick: (src: string) => void;
}

export function ChatWindow({
  messagesLoading,
  groupedMessages,
  hasMoreMessages,
  isLoadingMore,
  isTyping,
  currentUserId,
  messageReactionsMap,
  selectedUserName,
  onLoadMoreMessages,
  onAddReaction,
  onRemoveReaction,
  onCopyMessage,
  onDeleteMessage,
  onImageClick,
}: ChatWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!messagesLoading && groupedMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [groupedMessages.length, messagesLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 min-h-0">
      {messagesLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={i % 2 === 0 ? "flex justify-start" : "flex justify-end"}>
              <Skeleton className="h-12 w-48 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : groupedMessages && groupedMessages.length > 0 ? (
        <>
          {hasMoreMessages && (
            <div className="flex justify-center mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={onLoadMoreMessages}
                disabled={isLoadingMore}
                className="gap-2"
                data-testid="button-load-more-messages"
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 rotate-180" />
                    Load older messages
                  </>
                )}
              </Button>
            </div>
          )}
          {groupedMessages.map((item, index) => {
            if (item.type === "separator") {
              return <DateSeparator key={`sep-${index}`} date={item.date} />;
            }
            return (
              <MessageBubble
                key={item.message.id}
                message={item.message}
                isOwn={item.message.senderId === currentUserId}
                showTail={item.showTail}
                reactions={messageReactionsMap[item.message.id]}
                onAddReaction={onAddReaction}
                onRemoveReaction={onRemoveReaction}
                onCopyMessage={onCopyMessage}
                onDeleteMessage={onDeleteMessage}
                currentUserId={currentUserId}
                onImageClick={onImageClick}
              />
            );
          })}
          {isTyping && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </>
      ) : (
        <EmptyMessagesState userName={selectedUserName} />
      )}
    </div>
  );
}
