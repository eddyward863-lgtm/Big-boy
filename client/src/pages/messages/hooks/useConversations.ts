import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, ArchivedConversation } from "@shared/schema";
import type { ChatThread } from "../types";

export function useConversations() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showArchivedSection, setShowArchivedSection] = useState(false);
  
  const [pinnedChats, setPinnedChats] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem('pinnedChats');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });

  const { data: threads, isLoading: threadsLoading } = useQuery<ChatThread[]>({
    queryKey: ["/api/messages/threads"],
    staleTime: 30000,
  });

  const { data: archivedConversations, isLoading: archivedLoading } = useQuery<(ArchivedConversation & { otherUser: User })[]>({
    queryKey: ["/api/conversations/archived"],
    staleTime: 60000,
  });

  const archiveMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("POST", `/api/conversations/${userId}/archive`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations/archived"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      toast({
        title: "Archived",
        description: "Conversation archived successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to archive conversation",
        variant: "destructive",
      });
    },
  });

  const unarchiveMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("DELETE", `/api/conversations/${userId}/archive`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations/archived"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      toast({
        title: "Unarchived",
        description: "Conversation restored successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unarchive conversation",
        variant: "destructive",
      });
    },
  });

  const handlePinChat = useCallback((userId: string) => {
    setPinnedChats(prev => {
      const newPinned = new Set(prev);
      if (newPinned.has(userId)) {
        newPinned.delete(userId);
        toast({
          title: "Chat unpinned",
          description: "Chat has been unpinned from the top.",
        });
      } else {
        newPinned.add(userId);
        toast({
          title: "Chat pinned",
          description: "Chat will appear at the top of your list.",
        });
      }
      localStorage.setItem('pinnedChats', JSON.stringify(Array.from(newPinned)));
      return newPinned;
    });
  }, [toast]);

  const archivedUserIds = useMemo(() => {
    return new Set(archivedConversations?.map(a => a.otherUserId) || []);
  }, [archivedConversations]);

  const filteredThreads = useMemo(() => {
    const filtered = threads?.filter((thread) => {
      const name = thread.user.firstName || thread.user.email || "";
      const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase());
      const notArchived = !archivedUserIds.has(thread.user.id);
      return matchesSearch && notArchived;
    });
    
    return filtered?.sort((a, b) => {
      const aPinned = pinnedChats.has(a.user.id);
      const bPinned = pinnedChats.has(b.user.id);
      
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      
      const aTime = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bTime = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return bTime - aTime;
    });
  }, [threads, searchQuery, archivedUserIds, pinnedChats]);

  return {
    threads,
    threadsLoading,
    archivedConversations,
    archivedLoading,
    searchQuery,
    setSearchQuery,
    showArchivedSection,
    setShowArchivedSection,
    pinnedChats,
    filteredThreads,
    handlePinChat,
    handleArchive: (userId: string) => archiveMutation.mutate(userId),
    handleUnarchive: (userId: string) => unarchiveMutation.mutate(userId),
  };
}
