import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { queryClient } from "@/lib/queryClient";
import type { Message } from "@shared/schema";
import type { WebSocketStatus } from "../types";

interface UseWebSocketProps {
  selectedUser: string | null;
  onTyping: (isTyping: boolean) => void;
}

export function useWebSocket({ selectedUser, onTyping }: UseWebSocketProps) {
  const { user: currentUser } = useAuth();
  const [wsStatus, setWsStatus] = useState<WebSocketStatus>("disconnected");
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const appendMessageToCache = useCallback((newMessage: Message, isOwnMessage: boolean = false) => {
    const conversationUserId = newMessage.senderId === currentUser?.id 
      ? newMessage.receiverId 
      : newMessage.senderId;
    
    queryClient.setQueryData<Message[]>(
      ["/api/messages", conversationUserId],
      (oldMessages) => {
        if (!oldMessages) return [newMessage];
        
        const existingIndex = oldMessages.findIndex(m => m.id === newMessage.id);
        if (existingIndex >= 0) return oldMessages;
        
        if (isOwnMessage) {
          const tempIndex = oldMessages.findIndex(
            m => m.id.startsWith('temp-') && 
                 m.content === newMessage.content && 
                 m.senderId === newMessage.senderId
          );
          if (tempIndex >= 0) {
            const updated = [...oldMessages];
            updated[tempIndex] = newMessage;
            return updated;
          }
        }
        
        return [...oldMessages, newMessage];
      }
    );

    queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
    queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
  }, [currentUser?.id]);

  useEffect(() => {
    if (!currentUser) return;

    const MAX_RECONNECT_ATTEMPTS = 10;
    const BASE_RECONNECT_DELAY = 1000;

    const connectWebSocket = async () => {
      try {
        setWsStatus("connecting");

        const tokenResponse = await fetch("/api/auth/ws-token", {
          credentials: "include",
        });

        if (!tokenResponse.ok) {
          console.error("Failed to get WebSocket token");
          setWsStatus("error");
          scheduleReconnect();
          return;
        }

        const { token } = await tokenResponse.json();

        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        const socket = new WebSocket(wsUrl);

        socket.onopen = () => {
          console.log("WebSocket connection opened, authenticating...");
          socket.send(JSON.stringify({ type: "auth", token }));
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);

            if (data.type === "auth_success") {
              console.log("WebSocket authenticated successfully");
              setWsStatus("connected");
              reconnectAttemptRef.current = 0;
            }

            if (data.type === "auth_error") {
              console.error("WebSocket auth error:", data.message);
              setWsStatus("error");
              socket.close();
              scheduleReconnect();
              return;
            }

            if (data.type === "new_message" && data.message) {
              console.log("Received new message via WebSocket:", data.message.id);
              appendMessageToCache(data.message, false);
            }

            if (data.type === "message_sent" && data.message) {
              console.log("Message sent confirmation:", data.message.id);
              appendMessageToCache(data.message, true);
            }

            if (data.type === "typing" && data.userId === selectedUser) {
              onTyping(true);
              if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
              }
              typingTimeoutRef.current = setTimeout(() => onTyping(false), 3000);
            }

            if (data.type === "user_status_change") {
              console.log(`User ${data.userId} is now ${data.isOnline ? "online" : "offline"}`);
              setOnlineUserIds((prev) => {
                const updated = new Set(prev);
                if (data.isOnline) {
                  updated.add(data.userId);
                } else {
                  updated.delete(data.userId);
                }
                return updated;
              });
            }
          } catch (error) {
            console.error("Error parsing WebSocket message:", error);
          }
        };

        socket.onclose = (event) => {
          console.log("WebSocket closed:", event.code, event.reason);
          setWsStatus("disconnected");
          wsRef.current = null;

          if (event.code !== 1000) {
            scheduleReconnect();
          }
        };

        socket.onerror = (error) => {
          console.error("WebSocket error:", error);
          setWsStatus("error");
        };

        wsRef.current = socket;
      } catch (error) {
        console.error("Failed to connect WebSocket:", error);
        setWsStatus("error");
        scheduleReconnect();
      }
    };

    const scheduleReconnect = () => {
      if (reconnectAttemptRef.current >= MAX_RECONNECT_ATTEMPTS) {
        console.log("Max reconnection attempts reached, stopping reconnection");
        return;
      }

      const delay = BASE_RECONNECT_DELAY * Math.pow(2, reconnectAttemptRef.current);
      console.log(`Scheduling reconnection attempt ${reconnectAttemptRef.current + 1} in ${delay}ms`);
      
      reconnectTimeoutRef.current = setTimeout(() => {
        reconnectAttemptRef.current++;
        connectWebSocket();
      }, delay);
    };

    connectWebSocket();

    pollingIntervalRef.current = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages", selectedUser] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/threads"] });
    }, 30000);

    return () => {
      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounting");
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [currentUser, selectedUser, appendMessageToCache, onTyping]);

  const sendTypingIndicator = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && selectedUser) {
      wsRef.current.send(JSON.stringify({
        type: "typing",
        receiverId: selectedUser,
      }));
    }
  }, [selectedUser]);

  return {
    wsStatus,
    wsRef,
    onlineUserIds,
    setOnlineUserIds,
    sendTypingIndicator,
  };
}
