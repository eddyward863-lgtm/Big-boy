import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { Search, Mic, MicOff, History, X, TrendingUp } from "lucide-react";
import { MIN_SEARCH_CHARS } from "../constants";
import { apiRequest } from "@/lib/queryClient";

interface SearchBarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  handleSearch: () => void;
  searchHistory: string[];
  addToSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  trendingSearches?: string[];
}

const DEFAULT_TRENDING = ["iPhone", "Laptop", "Textbooks", "Room Decor", "Shoes", "Chargers", "Headphones", "Mattress"];

const NATURAL_LANGUAGE_EXAMPLES = [
  "cheap phones under 10k",
  "laptop for coding",
  "used textbooks near me",
  "affordable furniture",
  "electronics in good condition",
];

export function SearchBar({ 
  searchQuery, 
  setSearchQuery, 
  handleSearch,
  searchHistory,
  addToSearchHistory,
  clearSearchHistory,
  trendingSearches = DEFAULT_TRENDING,
}: SearchBarProps) {
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const trackSearchMutation = useMutation({
    mutationFn: async (query: string) => {
      await apiRequest("POST", "/api/trending-searches", { query });
    },
  });

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, [setSearchQuery]);

  const toggleVoiceSearch = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleHistoryClick = (query: string) => {
    setSearchQuery(query);
    setShowDropdown(false);
    trackSearchMutation.mutate(query);
    setTimeout(() => handleSearch(), 0);
  };

  const handleTrendingClick = (query: string) => {
    setSearchQuery(query);
    setShowDropdown(false);
    addToSearchHistory(query);
    trackSearchMutation.mutate(query);
    setTimeout(() => handleSearch(), 0);
  };

  const handleInputFocus = () => {
    if (searchHistory.length > 0 || trendingSearches.length > 0) {
      setShowDropdown(true);
    }
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim().length >= MIN_SEARCH_CHARS) {
      trackSearchMutation.mutate(searchQuery.trim());
    }
    handleSearch();
  };

  const handleInputBlur = () => {
    setTimeout(() => setShowDropdown(false), 200);
  };

  return (
    <div className="mb-4 space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="search"
          placeholder="Search products... (type 2+ characters)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearchSubmit();
              setShowDropdown(false);
            }
          }}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          className={`pl-10 pr-12 ${searchQuery.length >= MIN_SEARCH_CHARS ? "ring-2 ring-primary/50" : ""}`}
          data-testid="input-search-products"
        />
        {speechSupported && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 transform -translate-y-1/2"
            onClick={toggleVoiceSearch}
            data-testid="button-voice-search"
          >
            {isListening ? (
              <Mic className="h-4 w-4 text-red-500 animate-pulse" />
            ) : (
              <Mic className="h-4 w-4 text-muted-foreground" />
            )}
          </Button>
        )}

        {showDropdown && (searchHistory.length > 0 || trendingSearches.length > 0) && (
          <div 
            className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-md"
            data-testid="dropdown-search-suggestions"
          >
            {searchHistory.length > 0 && (
              <div className="p-2 border-b">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <History className="h-3 w-3" />
                    <span>Recent Searches</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      clearSearchHistory();
                    }}
                    data-testid="button-clear-search-history"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                </div>
                <div className="space-y-1">
                  {searchHistory.map((query, index) => (
                    <button
                      key={`history-${index}`}
                      className="w-full text-left px-2 py-1.5 text-sm rounded hover-elevate active-elevate-2 flex items-center gap-2"
                      onClick={() => handleHistoryClick(query)}
                      data-testid={`search-history-item-${index}`}
                    >
                      <History className="h-3 w-3 text-muted-foreground" />
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {trendingSearches.length > 0 && (
              <div className="p-2">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <TrendingUp className="h-3 w-3" />
                  <span>Trending Searches</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {trendingSearches.map((query, index) => (
                    <Badge
                      key={`trending-${index}`}
                      variant="secondary"
                      className="cursor-pointer"
                      onClick={() => handleTrendingClick(query)}
                      data-testid={`trending-search-${index}`}
                    >
                      {query}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {searchHistory.length === 0 && (
              <div className="p-2 border-t">
                <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                  <Search className="h-3 w-3" />
                  <span>Try natural language searches</span>
                </div>
                <div className="space-y-1">
                  {NATURAL_LANGUAGE_EXAMPLES.slice(0, 3).map((query, index) => (
                    <button
                      key={`example-${index}`}
                      className="w-full text-left px-2 py-1.5 text-sm rounded hover-elevate active-elevate-2 flex items-center gap-2 text-muted-foreground italic"
                      onClick={() => handleTrendingClick(query)}
                      data-testid={`search-example-${index}`}
                    >
                      "{query}"
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {searchQuery.length > 0 && searchQuery.length < MIN_SEARCH_CHARS && (
        <p className="text-xs text-muted-foreground">
          Type {MIN_SEARCH_CHARS - searchQuery.length} more character(s) to search
        </p>
      )}

      {isListening && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          Listening... Speak now
        </div>
      )}
    </div>
  );
}

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}
