import { memo, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Archive, ArchiveRestore, CheckCircle, Pin } from "lucide-react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import type { ChatThread } from "../types";
import { formatRelativeTime } from "../utils";

interface ConversationItemProps {
  thread: ChatThread;
  isSelected: boolean;
  onClick: () => void;
  isOnline: boolean;
  onArchive: () => void;
  onPin: () => void;
  isPinned?: boolean;
  isArchived?: boolean;
}

export const ConversationItem = memo(function ConversationItem({
  thread,
  isSelected,
  onClick,
  isOnline,
  onArchive,
  onPin,
  isPinned = false,
  isArchived = false,
}: ConversationItemProps) {
  const x = useMotionValue(0);
  const archiveOpacity = useTransform(x, [-100, -50, 0], [1, 0.5, 0]);
  
  const isSystemAccount = thread.user.isSystemAccount === true;
  const effectiveOnline = isSystemAccount ? true : isOnline;
  
  const lastMessageTime = useMemo(() => {
    return thread.lastMessage?.createdAt
      ? formatRelativeTime(new Date(thread.lastMessage.createdAt))
      : null;
  }, [thread.lastMessage?.createdAt]);

  const handleDragEnd = useCallback(() => {
    if (x.get() < -80) {
      onArchive();
    }
  }, [x, onArchive]);

  const handlePinClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onPin();
  }, [onPin]);

  return (
    <motion.div 
      className="relative overflow-hidden group"
      data-testid={`thread-${thread.user.id}`}
    >
      <motion.div 
        className="absolute right-0 top-0 bottom-0 flex items-center justify-end pr-4 bg-gradient-to-l from-orange-500 to-orange-400"
        style={{ 
          opacity: archiveOpacity,
          width: '100%'
        }}
      >
        <div className="flex flex-col items-center text-white">
          {isArchived ? (
            <>
              <ArchiveRestore className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">Unarchive</span>
            </>
          ) : (
            <>
              <Archive className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">Archive</span>
            </>
          )}
        </div>
      </motion.div>
      
      <motion.div
        className={`relative p-4 cursor-pointer hover-elevate ${
          isSelected ? "bg-accent" : "bg-background"
        }`}
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -100, right: 0 }}
        dragElastic={0.2}
        onDragEnd={handleDragEnd}
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className={`h-6 w-6 shrink-0 transition-opacity ${
              isPinned ? "opacity-100 text-primary" : "opacity-0 group-hover:opacity-100"
            }`}
            onClick={handlePinClick}
            data-testid={`button-pin-thread-${thread.user.id}`}
          >
            <Pin className={`h-3.5 w-3.5 ${isPinned ? "fill-current" : ""}`} />
          </Button>
          
          <button
            onClick={onClick}
            className="flex items-center gap-3 flex-1 min-w-0 text-left"
          >
            <div className="relative">
              <Avatar className={isSystemAccount ? "ring-2 ring-yellow-500/50" : ""}>
                <AvatarImage src={thread.user.profileImageUrl || undefined} loading="lazy" />
                <AvatarFallback className={isSystemAccount ? "bg-gradient-to-br from-yellow-500/30 to-amber-400/20" : ""}>
                  {thread.user.firstName?.[0] || thread.user.email?.[0]}
                </AvatarFallback>
              </Avatar>
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${
                  effectiveOnline ? "bg-green-500" : "bg-muted-foreground/50"
                }`}
                data-testid={`status-online-${thread.user.id}`}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  {isPinned && (
                    <Pin className="h-3 w-3 text-primary shrink-0 fill-current" data-testid={`icon-pinned-${thread.user.id}`} />
                  )}
                  <p className="font-medium truncate" data-testid={`text-thread-name-${thread.user.id}`}>
                    {thread.user.firstName || thread.user.email}
                  </p>
                  {isSystemAccount && (
                    <CheckCircle 
                      className="h-4 w-4 text-yellow-500 shrink-0" 
                      data-testid={`badge-verified-${thread.user.id}`}
                    />
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {lastMessageTime && (
                    <span 
                      className="text-xs text-muted-foreground"
                      data-testid={`text-thread-time-${thread.user.id}`}
                    >
                      {lastMessageTime}
                    </span>
                  )}
                  {thread.unreadCount > 0 && (
                    <Badge 
                      variant="default" 
                      className="min-w-[20px] h-5 flex items-center justify-center text-xs animate-pulse"
                      data-testid={`badge-unread-${thread.user.id}`}
                    >
                      {thread.unreadCount}
                    </Badge>
                  )}
                </div>
              </div>
              {thread.lastMessage && (
                <p 
                  className="text-sm text-muted-foreground truncate mt-0.5"
                  data-testid={`text-thread-preview-${thread.user.id}`}
                >
                  {thread.lastMessage.content}
                </p>
              )}
            </div>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
});
