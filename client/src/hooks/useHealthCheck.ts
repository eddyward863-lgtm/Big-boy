import { useState, useEffect, useRef, useCallback } from "react";

export type ConnectionState = "online" | "offline" | "checking";
export type WebSocketState = "connecting" | "connected" | "disconnected" | "error";
export type ServerHealthState = "healthy" | "unhealthy" | "checking" | "unknown";

export interface HealthStatus {
  isOnline: boolean;
  connectionState: ConnectionState;
  webSocketState: WebSocketState;
  serverHealthState: ServerHealthState;
  lastHealthCheck: Date | null;
  reconnectAttempts: number;
  latency: number | null;
}

interface UseHealthCheckOptions {
  pollInterval?: number;
  maxReconnectAttempts?: number;
  enableWebSocketMonitoring?: boolean;
}

const DEFAULT_POLL_INTERVAL = 60000; // Reduced polling frequency to 60 seconds
const DEFAULT_MAX_RECONNECT_ATTEMPTS = 3; // Reduced reconnect attempts

export function useHealthCheck(options: UseHealthCheckOptions = {}) {
  const {
    pollInterval = DEFAULT_POLL_INTERVAL,
    maxReconnectAttempts = DEFAULT_MAX_RECONNECT_ATTEMPTS,
    enableWebSocketMonitoring = true,
  } = options;

  const [status, setStatus] = useState<HealthStatus>({
    isOnline: navigator.onLine,
    connectionState: navigator.onLine ? "online" : "offline",
    webSocketState: "disconnected",
    serverHealthState: "unknown",
    lastHealthCheck: null,
    reconnectAttempts: 0,
    latency: null,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const healthPollRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const mountedRef = useRef(true);

  const checkServerHealth = useCallback(async () => {
    if (!navigator.onLine) {
      setStatus((prev) => ({
        ...prev,
        serverHealthState: "unknown",
        latency: null,
      }));
      return;
    }

    setStatus((prev) => ({ ...prev, serverHealthState: "checking" }));

    const startTime = performance.now();

    try {
      const response = await fetch("/api/health", {
        method: "GET",
        credentials: "include",
        headers: { "Cache-Control": "no-cache" },
      });

      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);

      if (mountedRef.current) {
        setStatus((prev) => ({
          ...prev,
          serverHealthState: response.ok ? "healthy" : "unhealthy",
          lastHealthCheck: new Date(),
          latency,
          reconnectAttempts: 0,
        }));
        reconnectAttemptsRef.current = 0;
      }
    } catch (error) {
      if (mountedRef.current) {
        reconnectAttemptsRef.current++;
        setStatus((prev) => ({
          ...prev,
          serverHealthState: "unhealthy",
          lastHealthCheck: new Date(),
          latency: null,
          reconnectAttempts: reconnectAttemptsRef.current,
        }));
      }
    }
  }, []);

  const connectWebSocket = useCallback(async () => {
    if (!enableWebSocketMonitoring || !navigator.onLine) return;

    try {
      setStatus((prev) => ({ ...prev, webSocketState: "connecting" }));

      const tokenResponse = await fetch("/api/auth/ws-token", {
        credentials: "include",
      });

      if (!tokenResponse.ok) {
        setStatus((prev) => ({ ...prev, webSocketState: "disconnected" }));
        return;
      }

      const { token } = await tokenResponse.json();
      if (!token || !mountedRef.current) return;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        socket.send(JSON.stringify({ type: "auth", token }));
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "auth_success") {
            if (mountedRef.current) {
              setStatus((prev) => ({
                ...prev,
                webSocketState: "connected",
                reconnectAttempts: 0,
              }));
              reconnectAttemptsRef.current = 0;
            }
          } else if (data.type === "auth_error") {
            setStatus((prev) => ({ ...prev, webSocketState: "error" }));
            socket.close();
          }
        } catch {
          // Ignore parse errors for non-JSON messages
        }
      };

      socket.onclose = (event) => {
        if (mountedRef.current) {
          setStatus((prev) => ({ ...prev, webSocketState: "disconnected" }));
          wsRef.current = null;

          if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
            const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
            reconnectAttemptsRef.current++;
            setStatus((prev) => ({
              ...prev,
              reconnectAttempts: reconnectAttemptsRef.current,
            }));
            reconnectTimeoutRef.current = setTimeout(connectWebSocket, delay);
          }
        }
      };

      socket.onerror = () => {
        if (mountedRef.current) {
          setStatus((prev) => ({ ...prev, webSocketState: "error" }));
        }
      };

      wsRef.current = socket;
    } catch {
      if (mountedRef.current) {
        setStatus((prev) => ({ ...prev, webSocketState: "error" }));
      }
    }
  }, [enableWebSocketMonitoring, maxReconnectAttempts]);

  const handleOnline = useCallback(() => {
    setStatus((prev) => ({
      ...prev,
      isOnline: true,
      connectionState: "online",
    }));
    checkServerHealth();
    if (enableWebSocketMonitoring && !wsRef.current) {
      connectWebSocket();
    }
  }, [checkServerHealth, connectWebSocket, enableWebSocketMonitoring]);

  const handleOffline = useCallback(() => {
    setStatus((prev) => ({
      ...prev,
      isOnline: false,
      connectionState: "offline",
      serverHealthState: "unknown",
      webSocketState: "disconnected",
    }));

    if (wsRef.current) {
      wsRef.current.close(1000, "Offline");
      wsRef.current = null;
    }
  }, []);

  const forceReconnect = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    setStatus((prev) => ({ ...prev, reconnectAttempts: 0 }));
    
    if (wsRef.current) {
      wsRef.current.close(1000, "Force reconnect");
      wsRef.current = null;
    }
    
    checkServerHealth();
    if (enableWebSocketMonitoring) {
      connectWebSocket();
    }
  }, [checkServerHealth, connectWebSocket, enableWebSocketMonitoring]);

  useEffect(() => {
    mountedRef.current = true;

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    checkServerHealth();
    if (enableWebSocketMonitoring) {
      connectWebSocket();
    }

    healthPollRef.current = setInterval(checkServerHealth, pollInterval);

    return () => {
      mountedRef.current = false;

      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      if (healthPollRef.current) {
        clearInterval(healthPollRef.current);
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, "Component unmounting");
        wsRef.current = null;
      }
    };
  }, [
    handleOnline,
    handleOffline,
    checkServerHealth,
    connectWebSocket,
    pollInterval,
    enableWebSocketMonitoring,
  ]);

  return {
    ...status,
    forceReconnect,
    checkServerHealth,
  };
}
