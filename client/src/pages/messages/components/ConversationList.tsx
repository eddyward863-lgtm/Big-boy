import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Archive, ChevronDown, ChevronUp, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { User, ArchivedConversation } from "@shared/schema";
import type { ChatThread } from "../types";
import { ConversationItem } from "./ConversationItem";
import { EmptyConversationsState } from "./EmptyState";

interface ConversationListProps {
  threads: ChatThread[] | undefined;
  threadsLoading: boolean;
  filteredThreads: ChatThread[] | undefined;
  archivedConversations: (ArchivedConversation & { otherUser: User })[] | undefined;
  selectedUser: string | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showArchivedSection: boolean;
  setShowArchivedSection: (show: boolean) => void;
  pinnedChats: Set<string>;
  onlineUserIds: Set<string>;
  onSelectThread: (userId: string) => void;
  onArchive: (userId: string) => void;
  onUnarchive: (userId: string) => void;
  onPin: (userId: string) => void;
}

export function ConversationList({
  threadsLoading,
  filteredThreads,
  archivedConversations,
  selectedUser,
  searchQuery,
  setSearchQuery,
  showArchivedSection,
  setShowArchivedSection,
  pinnedChats,
  onlineUserIds,
  onSelectThread,
  onArchive,
  onUnarchive,
  onPin,
}: ConversationListProps) {
  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg mb-3" data-testid="text-messages-title">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="pl-9"
            data-testid="input-search-threads"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {threadsLoading ? (
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredThreads && filteredThreads.length > 0 ? (
          <div className="divide-y">
            {filteredThreads.map((thread) => (
              <ConversationItem
                key={thread.user.id}
                thread={thread}
                isSelected={selectedUser === thread.user.id}
                onClick={() => onSelectThread(thread.user.id)}
                isOnline={onlineUserIds.has(thread.user.id)}
                onArchive={() => onArchive(thread.user.id)}
                onPin={() => onPin(thread.user.id)}
                isPinned={pinnedChats.has(thread.user.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyConversationsState />
        )}

        {archivedConversations && archivedConversations.length > 0 && (
          <div className="border-t">
            <button
              onClick={() => setShowArchivedSection(!showArchivedSection)}
              className="w-full p-4 flex items-center justify-between text-sm text-muted-foreground hover-elevate"
              data-testid="button-toggle-archived"
            >
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4" />
                <span>Archived ({archivedConversations.length})</span>
              </div>
              {showArchivedSection ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            
            <AnimatePresence>
              {showArchivedSection && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden divide-y"
                >
                  {archivedConversations.map((archived) => (
                    <ConversationItem
                      key={archived.otherUser.id}
                      thread={{
                        user: archived.otherUser,
                        unreadCount: 0,
                      }}
                      isSelected={selectedUser === archived.otherUser.id}
                      onClick={() => onSelectThread(archived.otherUser.id)}
                      isOnline={onlineUserIds.has(archived.otherUser.id)}
                      onArchive={() => onUnarchive(archived.otherUser.id)}
                      onPin={() => onPin(archived.otherUser.id)}
                      isPinned={pinnedChats.has(archived.otherUser.id)}
                      isArchived={true}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
