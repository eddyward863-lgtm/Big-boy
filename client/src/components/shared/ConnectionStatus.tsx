import { useState, useEffect } from "react";
import { Wifi, WifiOff, Server, Activity, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useHealthCheck, type HealthStatus } from "@/hooks/useHealthCheck";
import { cn } from "@/lib/utils";

const INITIAL_DELAY_MS = 5000;

interface ConnectionStatusProps {
  variant?: "compact" | "detailed" | "indicator";
  showReconnectButton?: boolean;
  className?: string;
}

function getStatusColor(status: HealthStatus): string {
  if (!status.isOnline) return "bg-destructive";
  if (status.serverHealthState === "unhealthy") return "bg-yellow-500";
  if (status.webSocketState === "error") return "bg-yellow-500";
  if (status.serverHealthState === "healthy" && status.webSocketState === "connected") {
    return "bg-green-500";
  }
  if (status.serverHealthState === "checking" || status.webSocketState === "connecting") {
    return "bg-yellow-500 animate-pulse";
  }
  return "bg-muted-foreground";
}

function getOverallStatus(status: HealthStatus): string {
  if (!status.isOnline) return "Offline";
  if (status.serverHealthState === "unhealthy") return "Server Issue";
  if (status.webSocketState === "error") return "Connection Error";
  if (status.serverHealthState === "healthy" && status.webSocketState === "connected") {
    return "Connected";
  }
  if (status.serverHealthState === "checking" || status.webSocketState === "connecting") {
    return "Connecting...";
  }
  return "Unknown";
}

function StatusIndicator({ status }: { status: HealthStatus }) {
  const statusColor = getStatusColor(status);
  
  return (
    <div className={cn("w-2 h-2 rounded-full", statusColor)} />
  );
}

function CompactStatus({ 
  status, 
  onReconnect,
  showReconnectButton 
}: { 
  status: HealthStatus; 
  onReconnect: () => void;
  showReconnectButton?: boolean;
}) {
  const [initialDelayPassed, setInitialDelayPassed] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialDelayPassed(true);
    }, INITIAL_DELAY_MS);
    
    return () => clearTimeout(timer);
  }, []);

  const overallStatus = getOverallStatus(status);
  const isHealthy = status.isOnline && 
    status.serverHealthState === "healthy" && 
    status.webSocketState === "connected";
  
  const isConnecting = status.serverHealthState === "checking" || status.webSocketState === "connecting";
  
  if (isHealthy) {
    return null;
  }
  
  if (!initialDelayPassed) {
    return null;
  }
  
  if (isConnecting && status.reconnectAttempts === 0) {
    return null;
  }

  if (!status.isOnline || status.serverHealthState === "unhealthy" || status.webSocketState === "error") {
    return (
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-destructive/10">
              <StatusIndicator status={status} />
              <span className="text-xs text-destructive">{overallStatus}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-xs space-y-1">
              <p>Network: {status.isOnline ? "Online" : "Offline"}</p>
              <p>Server: {status.serverHealthState}</p>
              {status.reconnectAttempts > 0 && (
                <p>Reconnect attempts: {status.reconnectAttempts}</p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
        {showReconnectButton && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onReconnect}
            className="h-7 px-2"
            data-testid="button-reconnect"
          >
            <RefreshCw className="w-3 h-3" />
          </Button>
        )}
      </div>
    );
  }

  return null;
}

function DetailedStatus({ 
  status, 
  onReconnect 
}: { 
  status: HealthStatus; 
  onReconnect: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
      <div className="p-3 rounded-lg border bg-card">
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between cursor-pointer">
            <div className="flex items-center gap-2">
              <StatusIndicator status={status} />
              <span className="text-sm font-medium">{getOverallStatus(status)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  onReconnect();
                }}
                className="h-7 w-7"
                data-testid="button-refresh-connection"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              {status.isOnline ? (
                <Wifi className="w-4 h-4" />
              ) : (
                <WifiOff className="w-4 h-4" />
              )}
              <span>Network</span>
            </div>
            <Badge 
              variant={status.isOnline ? "default" : "destructive"} 
              className="text-xs"
            >
              {status.isOnline ? "Online" : "Offline"}
            </Badge>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Server className="w-4 h-4" />
              <span>Server</span>
            </div>
            <Badge 
              variant={
                status.serverHealthState === "healthy" 
                  ? "default" 
                  : status.serverHealthState === "unhealthy" 
                  ? "destructive" 
                  : "secondary"
              }
              className="text-xs"
            >
              {status.serverHealthState}
            </Badge>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="w-4 h-4" />
              <span>WebSocket</span>
            </div>
            <Badge 
              variant={
                status.webSocketState === "connected" 
                  ? "default" 
                  : status.webSocketState === "error" 
                  ? "destructive" 
                  : "secondary"
              }
              className="text-xs"
            >
              {status.webSocketState}
            </Badge>
          </div>

          {status.latency !== null && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Latency</span>
              <span className="text-xs font-mono">{status.latency}ms</span>
            </div>
          )}

          {status.reconnectAttempts > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Reconnect attempts</span>
              <span className="text-xs font-mono">{status.reconnectAttempts}</span>
            </div>
          )}

          {status.lastHealthCheck && (
            <div className="text-xs text-muted-foreground pt-1 border-t">
              Last check: {status.lastHealthCheck.toLocaleTimeString()}
            </div>
          )}
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}

function IndicatorOnly({ status }: { status: HealthStatus }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="p-1">
          <StatusIndicator status={status} />
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">{getOverallStatus(status)}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function ConnectionStatus({ 
  variant = "compact", 
  showReconnectButton = true,
  className 
}: ConnectionStatusProps) {
  const healthStatus = useHealthCheck();

  return (
    <div className={className} data-testid="connection-status">
      {variant === "compact" && (
        <CompactStatus 
          status={healthStatus} 
          onReconnect={healthStatus.forceReconnect}
          showReconnectButton={showReconnectButton}
        />
      )}
      {variant === "detailed" && (
        <DetailedStatus 
          status={healthStatus} 
          onReconnect={healthStatus.forceReconnect}
        />
      )}
      {variant === "indicator" && (
        <IndicatorOnly status={healthStatus} />
      )}
    </div>
  );
}
