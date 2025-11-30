import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AnimatePresence } from "framer-motion";
import { Inbox, MessageSquare } from "lucide-react";
import { MessageItem } from "./MessageItem";
import type { SecretMessageWithLink } from "../types";

interface MessagesListProps {
  messages: SecretMessageWithLink[] | undefined;
  isLoading: boolean;
  unreadCount: number;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export function MessagesList({ 
  messages, 
  isLoading, 
  unreadCount,
  onMarkRead, 
  onDelete 
}: MessagesListProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Inbox className="h-5 w-5 text-purple-400" />
        <h2 className="text-lg font-semibold">Received Messages</h2>
        {unreadCount > 0 && (
          <Badge className="bg-purple-500 text-white">
            {unreadCount} new
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : messages && messages.length > 0 ? (
        <ScrollArea className="max-h-[500px]">
          <div className="space-y-3 pr-4">
            <AnimatePresence>
              {messages.map((message) => (
                <MessageItem
                  key={message.id}
                  message={message}
                  onMarkRead={onMarkRead}
                  onDelete={onDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        </ScrollArea>
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800/50">
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">No messages yet</p>
            <p className="text-sm text-muted-foreground/70">Share your link to start receiving anonymous messages</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
