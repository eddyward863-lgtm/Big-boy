import { 
  MessageCircle, 
  X, 
  Volume2, 
  VolumeX, 
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useChatBot } from "./hooks/useChatBot";
import { ChatWindow } from "./ChatWindow";
import { ChatInput } from "./ChatInput";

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

  const isNotOnHome = location !== "/";

  if (!isOpen) {
    return (
      <Button
        size="lg"
        className="fixed bottom-[4.5rem] right-4 sm:bottom-6 sm:right-6 rounded-full shadow-2xl z-[9999] bg-primary border-2 border-primary-foreground/10 h-14 w-14"
        onClick={() => setIsOpen(true)}
        data-testid="button-open-chatbot"
        aria-label="Open chat assistant"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-background animate-pulse"></span>
      </Button>
    );
  }

  return (
    <Card 
      className="fixed bottom-[4.5rem] right-4 sm:bottom-6 sm:right-6 w-[calc(100vw-2rem)] sm:w-[400px] h-[60vh] sm:h-[600px] max-h-[600px] shadow-2xl flex flex-col z-[9999] border-2 bg-background/95 backdrop-blur-sm" 
      data-testid="card-chatbot"
    >
      <div className="flex items-center justify-between gap-2 p-3 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-2">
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
          <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center">
            <MessageCircle className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">Campus AI Assistant</h3>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              <span className="text-xs text-muted-foreground">Online - Pidgin and English</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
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
    </Card>
  );
}
