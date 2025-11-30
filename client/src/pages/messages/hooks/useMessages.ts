import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { Message, DisappearingMessageSetting } from "@shared/schema";
import type { ReactionWithUser, WebSocketStatus } from "../types";
import { INITIAL_MESSAGE_LIMIT } from "../types";
import { isSameDay } from "../utils";

interface UseMessagesProps {
  selectedUser: string | null;
  wsStatus: WebSocketStatus;
  wsRef: React.MutableRefObject<WebSocket | null>;
  filePreview: string | null;
  isMobile: boolean;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}

export function useMessages({
  selectedUser,
  wsStatus,
  wsRef,
  filePreview,
  isMobile,
  textareaRef,
}: UseMessagesProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  
  const [displayedMessageCount, setDisplayedMessageCount] = useState(INITIAL_MESSAGE_LIMIT);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [messageReactionsMap, setMessageReactionsMap] = useState<Record<string, ReactionWithUser[]>>({});
  const [isUploading, setIsUploading] = useState(false);
  const contentRef = useRef("");

  const { data: messages, isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages", selectedUser],
    enabled: !!selectedUser,
    staleTime: 10000,
  });

  const { data: disappearingSettings } = useQuery<DisappearingMessageSetting>({
    queryKey: ["/api/conversations", selectedUser, "disappearing"],
    enabled: !!selectedUser,
    staleTime: 60000,
  });

  useEffect(() => {
    setDisplayedMessageCount(INITIAL_MESSAGE_LIMIT);
  }, [selectedUser]);

  useEffect(() => {
    if (messages && messages.length > 0) {
      const visibleMessages = messages.slice(-displayedMessageCount);
      
      const fetchReactions = async () => {
        const reactionsPromises = visibleMessages.map(async (message) => {
          try {
            const response = await fetch(`/api/messages/${message.id}/reactions`, {
              credentials: 'include'
            });
            if (response.ok) {
              const reactions = await response.json();
              return { messageId: message.id, reactions };
            }
          } catch (error) {
          }
          return { messageId: message.id, reactions: [] };
        });

        const results = await Promise.all(reactionsPromises);
        const reactionsMap: Record<string, ReactionWithUser[]> = {};
        results.forEach(({ messageId, reactions }) => {
          if (reactions && reactions.length > 0) {
            reactionsMap[messageId] = reactions;
          }
        });
        setMessageReactionsMap(reactionsMap);
      };
      fetchReactions();
    }
  }, [messages, displayedMessageCount]);

  const addReactionMutation = useMutation({
    mutationFn: async ({ messageId, reaction }: { messageId: string; reaction: string }) => {
      return await apiRequest("POST", `/api/messages/${messageId}/reactions`, { reaction });
    },
    onSuccess: (_, { messageId }) => {
      fetch(`/api/messages/${messageId}/reactions`, { credentials: 'include' })
        .then(res => res.json())
        .then(reactions => {
          setMessageReactionsMap(prev => ({ ...prev, [messageId]: reactions }));
        });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add reaction",
        variant: "destructive",
      });
    },
  });

  const removeReactionMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return await apiRequest("DELETE", `/api/messages/${messageId}/reactions`);
    },
    onSuccess: (_, messageId) => {
      fetch(`/api/messages/${messageId}/reactions`, { credentials: 'include' })
        .then(res => res.json())
        .then(reactions => {
          setMessageReactionsMap(prev => ({ ...prev, [messageId]: reactions }));
        });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove reaction",
        variant: "destructive",
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return await apiRequest("DELETE", `/api/messages/${messageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedUser] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
      toast({
        title: "Message deleted",
        description: "Your message has been deleted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete message",
        variant: "destructive",
      });
    },
  });

  const setDisappearingMutation = useMutation({
    mutationFn: async ({ userId, duration }: { userId: string; duration: number }) => {
      return await apiRequest("POST", `/api/conversations/${userId}/disappearing`, { duration });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedUser, "disappearing"] });
      toast({
        title: "Settings updated",
        description: "Disappearing messages setting saved",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update disappearing messages setting",
        variant: "destructive",
      });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async ({ content, file }: { content: string; file?: File | null }) => {
      if (file) {
        setIsUploading(true);
        const formData = new FormData();
        formData.append("attachment", file);
        formData.append("receiverId", selectedUser || "");
        formData.append("content", content);

        const response = await fetch("/api/messages/with-attachment", {
          method: "POST",
          body: formData,
          credentials: "include",
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || "Failed to send message");
        }

        return await response.json();
      }

      if (wsStatus === "connected" && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: "message",
          receiverId: selectedUser,
          content,
        }));
        return { success: true, viaWebSocket: true };
      }

      return await apiRequest("POST", "/api/messages", {
        receiverId: selectedUser,
        content,
      });
    },
    onMutate: async ({ content, file }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/messages", selectedUser] });

      const previousMessages = queryClient.getQueryData<Message[]>(["/api/messages", selectedUser]);

      const optimisticMessage: Message = {
        id: `temp-${Date.now()}`,
        senderId: currentUser?.id || "",
        receiverId: selectedUser || "",
        content: file ? (content || "[Image]") : content,
        images: file && filePreview ? [filePreview] : null,
        voiceNote: null,
        isRead: false,
        isDeleted: false,
        createdAt: new Date(),
        productId: null,
      };

      queryClient.setQueryData<Message[]>(
        ["/api/messages", selectedUser],
        (old) => [...(old || []), optimisticMessage]
      );

      return { previousMessages, optimisticMessage };
    },
    onSuccess: (data) => {
      setIsUploading(false);
      contentRef.current = "";
      
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        
        if (isMobile) {
          requestAnimationFrame(() => {
            textareaRef.current?.focus();
            setTimeout(() => {
              textareaRef.current?.focus();
            }, 50);
          });
        }
      }

      if (!(data as any)?.viaWebSocket) {
        queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedUser] });
        queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
      }
    },
    onError: (error, _, context) => {
      setIsUploading(false);
      if (context?.previousMessages) {
        queryClient.setQueryData(["/api/messages", selectedUser], context.previousMessages);
      }
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleCopyMessage = useCallback((content: string) => {
    navigator.clipboard.writeText(content).then(() => {
      toast({
        title: "Copied",
        description: "Message copied to clipboard.",
      });
    }).catch(() => {
      toast({
        title: "Error",
        description: "Failed to copy message to clipboard.",
        variant: "destructive",
      });
    });
  }, [toast]);

  const hasMoreMessages = useMemo(() => {
    return messages ? messages.length > displayedMessageCount : false;
  }, [messages, displayedMessageCount]);

  const paginatedMessages = useMemo(() => {
    if (!messages) return [];
    if (messages.length > displayedMessageCount) {
      return messages.slice(messages.length - displayedMessageCount);
    }
    return messages;
  }, [messages, displayedMessageCount]);

  const handleLoadMoreMessages = useCallback(() => {
    setIsLoadingMore(true);
    setTimeout(() => {
      setDisplayedMessageCount(prev => prev + INITIAL_MESSAGE_LIMIT);
      setIsLoadingMore(false);
    }, 200);
  }, []);

  const groupedMessages = useMemo(() => {
    return paginatedMessages.reduce((acc, msg, index, arr) => {
      const msgDate = new Date(msg.createdAt!);
      const prevMsg = arr[index - 1];
      const prevDate = prevMsg ? new Date(prevMsg.createdAt!) : null;

      if (!prevDate || !isSameDay(msgDate, prevDate)) {
        acc.push({ type: "separator" as const, date: msgDate });
      }

      const nextMsg = arr[index + 1];
      const showTail = !nextMsg || 
        nextMsg.senderId !== msg.senderId ||
        !isSameDay(new Date(nextMsg.createdAt!), msgDate);

      acc.push({ type: "message" as const, message: msg, showTail });
      return acc;
    }, [] as Array<{ type: "separator"; date: Date } | { type: "message"; message: Message; showTail: boolean }>);
  }, [paginatedMessages]);

  return {
    messages,
    messagesLoading,
    disappearingSettings,
    messageReactionsMap,
    isUploading,
    setIsUploading,
    contentRef,
    hasMoreMessages,
    isLoadingMore,
    groupedMessages,
    sendMutation,
    handleLoadMoreMessages,
    handleAddReaction: (messageId: string, reaction: string) => addReactionMutation.mutate({ messageId, reaction }),
    handleRemoveReaction: (messageId: string) => removeReactionMutation.mutate(messageId),
    handleDeleteMessage: (messageId: string) => deleteMessageMutation.mutate(messageId),
    handleCopyMessage,
    handleDisappearingUpdate: (duration: number) => {
      if (selectedUser) {
        setDisappearingMutation.mutate({ userId: selectedUser, duration });
      }
    },
  };
}
