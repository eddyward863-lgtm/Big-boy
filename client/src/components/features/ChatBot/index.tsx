import { useState } from "react";
import { 
  MessageCircle, 
  X, 
  Volume2, 
  VolumeX, 
  ArrowLeft,
  Trash2,
  HelpCircle,
  MessageSquarePlus,
  BookOpen,
  Headphones,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useChatBot } from "./hooks/useChatBot";
import { ChatWindow } from "./ChatWindow";
import { ChatInput } from "./ChatInput";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

function SupportTeamAvatars() {
  return (
    <div className="flex items-center gap-2 py-2">
      <div className="flex -space-x-2">
        {[
          { initials: "AI", bg: "bg-primary" },
          { initials: "CS", bg: "bg-green-500" },
          { initials: "HM", bg: "bg-blue-500" },
        ].map((member, i) => (
          <Avatar key={i} className={`h-7 w-7 border-2 border-background ${member.bg}`}>
            <AvatarFallback className="text-[10px] text-white font-medium">
              {member.initials}
            </AvatarFallback>
          </Avatar>
        ))}
      </div>
      <div className="flex flex-col">
        <span className="text-xs font-medium">Support Team</span>
        <span className="text-[10px] text-muted-foreground">Usually replies instantly</span>
      </div>
    </div>
  );
}

export default function ChatBot() {
  const {
    location,
    isOpen,
    setIsOpen,
    messages,
    input,
    setInput,
    isLoading,
    loadingTime,
    showPaymentWarning,
    soundEnabled,
    setSoundEnabled,
    isListening,
    scrollRef,
    sendMessage,
    handleKeyPress,
    handleQuickAction,
    handleNavigateAction,
    toggleVoiceInput,
    deleteMessage,
    clearChat,
    goBack,
  } = useChatBot();

  const [showFabMenu, setShowFabMenu] = useState(false);
  const [isMobileFullscreen, setIsMobileFullscreen] = useState(false);

  const { data: user } = useQuery<{ firstName?: string; lastName?: string; trustScore?: number; isVerified?: boolean } | null>({
    queryKey: ["/api/users/me"],
  });

  const isNotOnHome = location !== "/";

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const fabOptions = [
    { icon: MessageCircle, label: "Chat with AI", action: () => { setIsOpen(true); setShowFabMenu(false); } },
    { icon: MessageSquarePlus, label: "Create Ticket", action: () => { handleNavigateAction("/support", "Support"); setShowFabMenu(false); } },
    { icon: BookOpen, label: "View FAQ", action: () => { handleNavigateAction("/support", "FAQ"); setShowFabMenu(false); } },
  ];

  if (!isOpen) {
    return (
      <>
        <AnimatePresence>
          {showFabMenu && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[9998] bg-black/20 backdrop-blur-sm"
              onClick={() => setShowFabMenu(false)}
            />
          )}
        </AnimatePresence>

        <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-[9999] flex flex-col-reverse items-end gap-2">
          <AnimatePresence>
            {showFabMenu && fabOptions.map((option, index) => (
              <motion.button
                key={option.label}
                initial={{ opacity: 0, scale: 0, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0, y: 10 }}
                transition={{ delay: index * 0.05, type: "spring", stiffness: 300 }}
                onClick={option.action}
                className="flex items-center gap-2 pl-3 pr-4 py-2 bg-background/80 backdrop-blur-md rounded-full shadow-lg border border-border/50 hover:bg-accent/80 transition-colors"
                data-testid={`button-fab-${option.label.toLowerCase().replace(/\s/g, '-')}`}
              >
                <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <option.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm font-medium">{option.label}</span>
              </motion.button>
            ))}
          </AnimatePresence>

          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1, rotate: showFabMenu ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 200 }}
            onClick={() => setShowFabMenu(!showFabMenu)}
            className="h-14 w-14 rounded-full bg-primary/90 backdrop-blur-md text-primary-foreground shadow-2xl flex items-center justify-center hover:bg-primary/80 transition-colors border-2 border-primary-foreground/20 relative"
            data-testid="button-open-chatbot"
            aria-label="Open chat assistant"
          >
            {showFabMenu ? (
              <ChevronUp className="h-6 w-6" />
            ) : (
              <MessageCircle className="h-6 w-6" />
            )}
            {!showFabMenu && (
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-background animate-pulse" />
            )}
          </motion.button>
        </div>
      </>
    );
  }

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  const chatClassName = isMobile || isMobileFullscreen
    ? "fixed inset-0 z-[9999] flex flex-col bg-background/98 backdrop-blur-sm"
    : "fixed bottom-6 right-6 w-[420px] h-[600px] max-h-[80vh] shadow-2xl flex flex-col z-[9999] border border-border/50 bg-background/80 backdrop-blur-xl rounded-xl";

  return (
    <motion.div
      initial={{ opacity: 0, y: isMobile ? "100%" : 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: isMobile ? "100%" : 20 }}
      className={chatClassName}
      data-testid="card-chatbot"
    >
      <div className="flex items-center justify-between gap-2 p-3 border-b bg-background sticky top-0 z-10">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isNotOnHome && (
            <Button
              size="icon"
              variant="ghost"
              onClick={goBack}
              data-testid="button-go-back"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          )}
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center flex-shrink-0 shadow-lg">
            <MessageCircle className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate">Campus AI Assistant</h3>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Beta</Badge>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-muted-foreground truncate">Online - Pidgin & English</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Button
            size="icon"
            variant="ghost"
            onClick={clearChat}
            data-testid="button-clear-chat"
            aria-label="Clear chat"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setSoundEnabled(!soundEnabled)}
            data-testid="button-toggle-sound"
            aria-label={soundEnabled ? "Mute notifications" : "Enable notifications"}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsOpen(false)}
            data-testid="button-close-chatbot"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {messages.length <= 1 && user?.firstName && (
        <div className="px-4 py-3 bg-primary/5 border-b">
          <p className="text-sm font-medium">
            {getGreeting()}, {user.firstName}!
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            How can I help you today?
          </p>
          <SupportTeamAvatars />
        </div>
      )}

      <ChatWindow
        ref={scrollRef}
        messages={messages}
        isLoading={isLoading}
        loadingTime={loadingTime}
        showPaymentWarning={showPaymentWarning}
        onDeleteMessage={deleteMessage}
      />

      <ChatInput
        input={input}
        setInput={setInput}
        isLoading={isLoading}
        isListening={isListening}
        location={location}
        onSend={() => sendMessage()}
        onKeyPress={handleKeyPress}
        onToggleVoice={toggleVoiceInput}
        onQuickAction={handleQuickAction}
        onNavigateAction={handleNavigateAction}
      />
    </motion.div>
  );
}
