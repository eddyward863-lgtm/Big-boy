import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Eye, EyeOff, Trash2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { SecretMessageWithLink } from "../types";

interface MessageItemProps {
  message: SecretMessageWithLink;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
}

export function MessageItem({ message, onMarkRead, onDelete }: MessageItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className={`bg-gradient-to-r from-purple-900/30 to-pink-900/20 border-purple-500/30 hover:border-purple-500/50 transition-colors ${!message.isRead ? 'border-l-4 border-l-pink-500 shadow-lg shadow-pink-500/20' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg bg-purple-600">
              <Eye className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-xs text-muted-foreground">
                  Via: {message.link?.prompt || "Anonymous link"}
                </span>
                {!message.isRead && (
                  <Badge className="bg-purple-500/20 text-purple-400 text-xs">New</Badge>
                )}
              </div>
              <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(message.createdAt!), { addSuffix: true })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-zinc-800/50">
            {!message.isRead && (
              <Button
                size="sm"
                variant="ghost"
                data-testid={`button-mark-read-${message.id}`}
                onClick={() => onMarkRead(message.id)}
                className="text-purple-400 hover:text-purple-300"
              >
                <EyeOff className="h-4 w-4 mr-1" />
                Mark as read
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              data-testid={`button-delete-message-${message.id}`}
              onClick={() => onDelete(message.id)}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
