import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { Message, QuickAction, SpeechRecognition, SpeechRecognitionEvent, SpeechRecognitionErrorEvent } from "../types";
import { 
  NOTIFICATION_SOUND, 
  CONTEXT_MESSAGES, 
  createInitialMessage, 
  generateMessageId, 
  getPageName, 
  formatMessage 
} from "../constants";

function getSpeechRecognition(): SpeechRecognition | null {
  if (typeof window === "undefined") return null;
  const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognitionClass) return null;
  return new SpeechRecognitionClass();
}

export function useChatBot() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [hasGreetedForPage, setHasGreetedForPage] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([createInitialMessage()]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingTime, setLoadingTime] = useState(0);
  const [showPaymentWarning, setShowPaymentWarning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(NOTIFICATION_SOUND);
    audioRef.current.volume = 0.3;
    
    const recognition = getSpeechRecognition();
    if (!recognition) {
      setSpeechSupported(false);
    } else {
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";
      
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => prev + (prev ? " " : "") + transcript);
        setIsListening(false);
      };
      
      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          toast({
            title: "Microphone access denied",
            description: "Please allow microphone access to use voice input.",
            variant: "destructive",
          });
        } else if (event.error !== "aborted") {
          toast({
            title: "Voice input error",
            description: "Could not understand. Please try again.",
            variant: "destructive",
          });
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [toast]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isLoading) {
      setLoadingTime(0);
      loadingTimerRef.current = setInterval(() => {
        setLoadingTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (loadingTimerRef.current) {
        clearInterval(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
      setLoadingTime(0);
    }

    return () => {
      if (loadingTimerRef.current) {
        clearInterval(loadingTimerRef.current);
      }
    };
  }, [isLoading]);

  useEffect(() => {
    if (isOpen && location !== hasGreetedForPage && CONTEXT_MESSAGES[location]) {
      const contextMessage = CONTEXT_MESSAGES[location];
      if (contextMessage && messages.length <= 2) {
        setMessages((prev) => {
          const lastMessage = prev[prev.length - 1];
          if (lastMessage?.content !== contextMessage) {
            return [...prev, { id: generateMessageId(), role: "assistant", content: contextMessage }];
          }
          return prev;
        });
        setHasGreetedForPage(location);
      }
    }
  }, [isOpen, location, hasGreetedForPage, messages.length]);

  const playNotificationSound = useCallback(() => {
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }, [soundEnabled]);

  const toggleVoiceInput = useCallback(() => {
    if (!speechSupported) {
      toast({
        title: "Voice input not supported",
        description: "Your browser doesn't support voice input. Try Chrome, Edge, or Safari.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current?.abort();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
        toast({
          title: "Voice input error",
          description: "Could not start voice input. Please try again.",
          variant: "destructive",
        });
      }
    }
  }, [isListening, speechSupported, toast]);

  const deleteMessage = useCallback((messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
  }, []);

  const sendMessage = useCallback(async (messageText?: string, navigateAfter?: string) => {
    const userMessage = (messageText || input).trim();
    if (!userMessage || isLoading) return;

    setInput("");
    setIsLoading(true);
    setShowPaymentWarning(false);

    setMessages((prev) => [...prev, { id: generateMessageId(), role: "user", content: userMessage }]);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          message: userMessage,
          currentPage: getPageName(location)
        }),
      });

      const data = await res.json();

      if (data.hasPaymentWarning) {
        setShowPaymentWarning(true);
      }

      const formattedMessage = formatMessage(data.message || "I no fit get response now. Try again!");

      setMessages((prev) => [
        ...prev,
        { id: generateMessageId(), role: "assistant", content: formattedMessage },
      ]);

      playNotificationSound();

      if (navigateAfter) {
        setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { id: generateMessageId(), role: "assistant", content: `Taking you to ${getPageName(navigateAfter)} now...` },
          ]);
          setTimeout(() => {
            navigate(navigateAfter);
            setIsOpen(false);
          }, 1000);
        }, 1500);
      }
    } catch (error: unknown) {
      console.error("Chatbot error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: generateMessageId(),
          role: "assistant",
          content: "Omo, something don wrong. Network no dey flow well. Abeg try again!",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, location, navigate, playNotificationSound]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const handleQuickAction = useCallback((action: QuickAction) => {
    sendMessage(action.message, action.navigateTo);
  }, [sendMessage]);

  const handleNavigateAction = useCallback((path: string, label: string) => {
    setMessages((prev) => [
      ...prev,
      { id: generateMessageId(), role: "user", content: `Take me to ${label}` },
      { id: generateMessageId(), role: "assistant", content: `No wahala! Taking you to ${label} now...` },
    ]);
    playNotificationSound();
    setTimeout(() => {
      navigate(path);
      setIsOpen(false);
    }, 1000);
  }, [navigate, playNotificationSound]);

  const clearChat = useCallback(() => {
    setMessages([createInitialMessage()]);
    setShowPaymentWarning(false);
    setHasGreetedForPage(null);
  }, []);

  const goBack = useCallback(() => {
    window.history.back();
  }, []);

  return {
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
    speechSupported,
    scrollRef,
    sendMessage,
    handleKeyPress,
    handleQuickAction,
    handleNavigateAction,
    toggleVoiceInput,
    deleteMessage,
    clearChat,
    goBack,
  };
}
