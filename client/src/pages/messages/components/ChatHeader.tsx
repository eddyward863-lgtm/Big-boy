import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  ArrowLeft, 
  CheckCircle, 
  Settings, 
  Timer, 
  Wifi, 
  WifiOff 
} from "lucide-react";
import { useLocation } from "wouter";
import { UserActionsMenu } from "@/components/features/UserActionsMenu";
import type { DisappearingMessageSetting } from "@shared/schema";
import type { ChatThread, WebSocketStatus } from "../types";
import { DISAPPEARING_DURATIONS } from "../types";
import { DisappearingMessagesSettings } from "./DisappearingMessagesSettings";

interface ChatHeaderProps {
  selectedUser: string;
  selectedThread: ChatThread | undefined;
  disappearingSettings: DisappearingMessageSetting | undefined;
  wsStatus: WebSocketStatus;
  onlineUserIds: Set<string>;
  isMobile: boolean;
  showConversationSettings: boolean;
  setShowConversationSettings: (show: boolean) => void;
  onBackToList: () => void;
  onDisappearingUpdate: (duration: number) => void;
}

export function ChatHeader({
  selectedUser,
  selectedThread,
  disappearingSettings,
  wsStatus,
  onlineUserIds,
  isMobile,
  showConversationSettings,
  setShowConversationSettings,
  onBackToList,
  onDisappearingUpdate,
}: ChatHeaderProps) {
  const [, navigate] = useLocation();
  const [showDisconnected, setShowDisconnected] = useState(false);
  
  useEffect(() => {
    let timeoutId: NodeJS.Timeout | null = null;
    
    if (wsStatus !== "connected") {
      timeoutId = setTimeout(() => {
        setShowDisconnected(true);
      }, 5000);
    } else {
      setShowDisconnected(false);
    }
    
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [wsStatus]);
  
  const isOnline = selectedThread?.user.isSystemAccount || onlineUserIds.has(selectedUser);

  return (
    <div className="p-4 border-b flex items-center gap-3 bg-background relative z-10 shrink-0">
      {isMobile && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onBackToList();
          }}
          data-testid="button-back-to-list"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      <button
        onClick={() => navigate(`/profile/${selectedUser}`)}
        className="flex items-center gap-3 cursor-pointer hover-elevate rounded-lg p-1 -m-1"
        data-testid="button-view-seller-profile"
      >
        <div className="relative">
          <Avatar className={selectedThread?.user.isSystemAccount ? "ring-2 ring-yellow-500/50" : ""}>
            <AvatarImage src={selectedThread?.user.profileImageUrl || undefined} />
            <AvatarFallback className={selectedThread?.user.isSystemAccount ? "bg-gradient-to-br from-yellow-500/30 to-amber-400/20" : ""}>
              {selectedThread?.user.firstName?.[0] || selectedThread?.user.email?.[0]}
            </AvatarFallback>
          </Avatar>
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${
              isOnline ? "bg-green-500" : "bg-muted-foreground/50"
            }`}
            data-testid="status-chat-online"
          />
        </div>
        <div className="text-left">
          <div className="flex items-center gap-1.5">
            <p className="font-semibold" data-testid="text-chat-user-name">
              {selectedThread?.user.firstName || selectedThread?.user.email}
            </p>
            {selectedThread?.user.isSystemAccount && (
              <CheckCircle className="h-4 w-4 text-yellow-500" data-testid="badge-official" />
            )}
          </div>
        </div>
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {selectedThread?.user.isSystemAccount && (
            <Badge variant="outline" className="text-xs bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400" data-testid="badge-official-account">
              Official
            </Badge>
          )}
          {selectedThread?.user.isVerified && !selectedThread?.user.isSystemAccount && (
            <Badge variant="outline" className="text-xs" data-testid="badge-verified">
              Verified
            </Badge>
          )}
          {disappearingSettings && disappearingSettings.duration > 0 && (
            <Badge variant="secondary" className="text-xs gap-1" data-testid="badge-disappearing">
              <Timer className="h-3 w-3" />
              {DISAPPEARING_DURATIONS.find(d => d.seconds === disappearingSettings.duration)?.label || "On"}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground" data-testid="text-chat-status">
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </div>
      
      {(wsStatus === "connected" || showDisconnected) && (
        <div 
          className="flex items-center gap-1 text-xs"
          data-testid="status-connection"
          title={wsStatus === "connected" ? "Real-time updates active" : "Polling for updates"}
        >
          {wsStatus === "connected" ? (
            <Wifi className="h-4 w-4 text-green-500" />
          ) : showDisconnected && wsStatus === "connecting" ? (
            <Wifi className="h-4 w-4 text-yellow-500 animate-pulse" />
          ) : showDisconnected ? (
            <WifiOff className="h-4 w-4 text-muted-foreground" />
          ) : null}
        </div>
      )}

      <Popover open={showConversationSettings} onOpenChange={setShowConversationSettings}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-conversation-settings"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72" align="end">
          <div className="space-y-4">
            <h4 className="font-medium">Conversation Settings</h4>
            <DisappearingMessagesSettings
              userId={selectedUser}
              currentSetting={disappearingSettings}
              onUpdate={onDisappearingUpdate}
            />
          </div>
        </PopoverContent>
      </Popover>
      
      {selectedThread && (
        <UserActionsMenu
          targetUserId={selectedThread.user.id}
          targetUserName={selectedThread.user.firstName || selectedThread.user.email || "User"}
        />
      )}
    </div>
  );
}
