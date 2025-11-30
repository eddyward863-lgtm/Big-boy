import { memo, useState, useRef, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check, CheckCheck, Heart, Copy, Trash2, MoreVertical } from "lucide-react";
import { AnimatePresence } from "framer-motion";
import type { Message } from "@shared/schema";
import type { ReactionWithUser } from "../types";
import { parseMessageContent } from "../utils";
import { MessageReactions } from "./MessageReactions";
import { ReactionPicker } from "./ReactionPicker";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showTail: boolean;
  reactions?: ReactionWithUser[];
  onAddReaction: (messageId: string, reaction: string) => void;
  onRemoveReaction: (messageId: string) => void;
  onCopyMessage: (content: string) => void;
  onDeleteMessage: (messageId: string) => void;
  currentUserId?: string;
  onImageClick?: (src: string) => void;
}

export const MessageBubble = memo(function MessageBubble({ 
  message, 
  isOwn, 
  showTail,
  reactions,
  onAddReaction,
  onRemoveReaction,
  onCopyMessage,
  onDeleteMessage,
  currentUserId,
  onImageClick
}: MessageBubbleProps) {
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  const formattedTime = useMemo(() => {
    const messageDate = new Date(message.createdAt!);
    return messageDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, [message.createdAt]);

  const parsedContent = useMemo(() => {
    if (!message.content) return [];
    return parseMessageContent(message.content);
  }, [message.content]);

  const plainTextContent = useMemo(() => {
    return parsedContent
      .filter(part => part.type === 'text')
      .map(part => part.value)
      .join(' ');
  }, [parsedContent]);

  const handleTouchStart = useCallback(() => {
    longPressTimerRef.current = setTimeout(() => {
      setShowContextMenu(true);
    }, 500);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setShowContextMenu(true);
  }, []);

  const handleReactionSelect = useCallback((reaction: string) => {
    onAddReaction(message.id, reaction);
    setShowReactionPicker(false);
  }, [message.id, onAddReaction]);

  const handleReactionClick = useCallback((reactionId: string) => {
    const userReaction = reactions?.find(r => r.userId === currentUserId && r.reaction === reactionId);
    if (userReaction) {
      onRemoveReaction(message.id);
    } else {
      onAddReaction(message.id, reactionId);
    }
  }, [reactions, currentUserId, message.id, onAddReaction, onRemoveReaction]);

  const handleCloseReactionPicker = useCallback(() => {
    setShowReactionPicker(false);
  }, []);

  const handleCopy = useCallback(() => {
    onCopyMessage(plainTextContent || message.content || '');
    setShowContextMenu(false);
  }, [onCopyMessage, plainTextContent, message.content]);

  const handleDelete = useCallback(() => {
    onDeleteMessage(message.id);
    setShowContextMenu(false);
  }, [onDeleteMessage, message.id]);
  
  return (
    <div
      className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-1 relative group`}
      data-testid={`message-${message.id}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={handleContextMenu}
    >
      <div className="relative flex items-center gap-1">
        <DropdownMenu open={showContextMenu} onOpenChange={setShowContextMenu}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={`h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ${isOwn ? "order-first" : "order-last"}`}
              data-testid={`button-message-menu-${message.id}`}
            >
              <MoreVertical className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isOwn ? "end" : "start"} className="w-40">
            {(message.content || plainTextContent) && (
              <DropdownMenuItem 
                onClick={handleCopy}
                data-testid={`button-copy-message-${message.id}`}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => {
                setShowContextMenu(false);
                setShowReactionPicker(true);
              }}
              data-testid={`button-react-message-${message.id}`}
            >
              <Heart className="h-4 w-4 mr-2" />
              React
            </DropdownMenuItem>
            {isOwn && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="text-destructive focus:text-destructive"
                  data-testid={`button-delete-message-${message.id}`}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div
          className={`relative max-w-[75%] ${message.imageUrl ? 'p-1' : 'px-3 py-2'} ${
            isOwn
              ? `bg-primary text-primary-foreground ${showTail ? "rounded-2xl rounded-br-sm" : "rounded-2xl"}`
              : `bg-muted ${showTail ? "rounded-2xl rounded-bl-sm" : "rounded-2xl"}`
          }`}
        >
          {message.imageUrl && (
            <div className="mb-1" data-testid={`image-attachment-${message.id}`}>
              <img
                src={message.imageUrl}
                alt="Message attachment"
                className="max-w-[250px] max-h-[300px] rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => onImageClick?.(message.imageUrl!)}
                loading="lazy"
              />
            </div>
          )}
          
          {message.content && (
            <div 
              className={`text-sm ${message.imageUrl ? 'px-2 pb-1' : ''}`}
              data-testid={`text-message-content-${message.id}`}
            >
              {parsedContent.map((part, index) => {
                if (part.type === 'image') {
                  return (
                    <img
                      key={index}
                      src={part.value}
                      alt="Shared image"
                      className="max-w-[250px] max-h-[300px] rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity my-1"
                      onClick={() => onImageClick?.(part.value)}
                      loading="lazy"
                      data-testid={`inline-image-${message.id}-${index}`}
                    />
                  );
                }
                return (
                  <p 
                    key={index} 
                    className="whitespace-pre-wrap break-words"
                  >
                    {part.value}
                  </p>
                );
              })}
            </div>
          )}
          
          <div className={`flex items-center gap-1 mt-1 ${message.imageUrl ? 'px-2' : ''} ${isOwn ? "justify-end" : "justify-start"}`}>
            <span 
              className={`text-[10px] ${isOwn ? "text-primary-foreground/70" : "text-muted-foreground"}`}
              data-testid={`text-message-time-${message.id}`}
            >
              {formattedTime}
            </span>
            
            {isOwn && (
              <span data-testid={`status-message-read-${message.id}`}>
                {message.isRead ? (
                  <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
                ) : (
                  <Check className="w-3.5 h-3.5 text-primary-foreground/70" />
                )}
              </span>
            )}
          </div>
          
          {showTail && (
            <div
              className={`absolute bottom-0 w-3 h-3 ${
                isOwn
                  ? "right-0 translate-x-1/2 bg-primary"
                  : "left-0 -translate-x-1/2 bg-muted"
              }`}
              style={{
                clipPath: isOwn
                  ? "polygon(0 0, 100% 0, 0 100%)"
                  : "polygon(100% 0, 0 0, 100% 100%)",
              }}
            />
          )}
        </div>
        
        {reactions && reactions.length > 0 && (
          <MessageReactions 
            reactions={reactions} 
            isOwn={isOwn}
            onReactionClick={handleReactionClick}
          />
        )}
        
        <AnimatePresence>
          {showReactionPicker && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={handleCloseReactionPicker}
              />
              <div className={`absolute ${isOwn ? "right-0" : "left-0"} -top-12 z-50`}>
                <ReactionPicker 
                  onSelect={handleReactionSelect}
                  onClose={handleCloseReactionPicker}
                />
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
