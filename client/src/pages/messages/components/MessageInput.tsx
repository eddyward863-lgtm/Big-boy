import { useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Paperclip, Send, Smile } from "lucide-react";
import { EmojiPicker } from "./EmojiPicker";
import { ImagePreview } from "./ImagePreview";
import { useMobileKeyboard } from "@/hooks/useMobileKeyboard";

interface MessageInputProps {
  messageContent: string;
  setMessageContent: (content: string) => void;
  selectedFile: File | null;
  filePreview: string | null;
  isUploading: boolean;
  isSending: boolean;
  isMobile: boolean;
  contentRef: React.MutableRefObject<string>;
  onSend: (e: React.FormEvent) => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  onEmojiSelect: (emoji: string) => void;
  onTyping: () => void;
}

export function MessageInput({
  messageContent,
  setMessageContent,
  selectedFile,
  filePreview,
  isUploading,
  isSending,
  isMobile,
  contentRef,
  onSend,
  onFileSelect,
  onRemoveFile,
  onEmojiSelect,
  onTyping,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isTextareaFocusedRef = useRef(false);
  const isFocusingRef = useRef(false);
  const isInteractingRef = useRef(false);
  const typingDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { setInputFocused } = useMobileKeyboard();

  useEffect(() => {
    return () => {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
      if (typingDebounceRef.current) {
        clearTimeout(typingDebounceRef.current);
      }
    };
  }, []);

  const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setMessageContent(newContent);
    contentRef.current = newContent;
    
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
    
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
    }
    typingDebounceRef.current = setTimeout(() => {
      onTyping();
    }, 500);
  }, [setMessageContent, contentRef, onTyping]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      onSend(e as unknown as React.FormEvent);
      
      if (isMobile) {
        e.currentTarget.focus();
      }
    }
  }, [onSend, isMobile]);

  const handleEmojiSelectInternal = useCallback((emoji: string) => {
    onEmojiSelect(emoji);
    
    if (textareaRef.current) {
      textareaRef.current.focus();
      if (isMobile) {
        requestAnimationFrame(() => {
          textareaRef.current?.focus();
        });
      }
    }
  }, [onEmojiSelect, isMobile]);

  const handleFocus = useCallback((e: React.FocusEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
    
    if (blurTimeoutRef.current) {
      clearTimeout(blurTimeoutRef.current);
      blurTimeoutRef.current = null;
    }
    
    isFocusingRef.current = true;
    isTextareaFocusedRef.current = true;
    isInteractingRef.current = true;
    
    if (isMobile) {
      setInputFocused(true);
      setTimeout(() => {
        isFocusingRef.current = false;
        if (isTextareaFocusedRef.current && textareaRef.current) {
          textareaRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }, 350);
    } else {
      setTimeout(() => {
        isFocusingRef.current = false;
      }, 100);
    }
  }, [isMobile, setInputFocused]);

  const handleBlur = useCallback((e: React.FocusEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
    
    if (isFocusingRef.current || isInteractingRef.current) {
      isInteractingRef.current = false;
      return;
    }
    
    isTextareaFocusedRef.current = false;
    
    if (isMobile) {
      if (blurTimeoutRef.current) {
        clearTimeout(blurTimeoutRef.current);
      }
      blurTimeoutRef.current = setTimeout(() => {
        if (!isTextareaFocusedRef.current && !isFocusingRef.current && !isInteractingRef.current) {
          setInputFocused(false);
        }
      }, 300);
    }
  }, [isMobile, setInputFocused]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
    if (isMobile) {
      e.preventDefault();
      e.currentTarget.focus();
    }
  }, [isMobile]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
    e.currentTarget.focus();
  }, []);

  const handleFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSend(e);
  }, [onSend]);

  const handleFormTouchStart = useCallback((e: React.TouchEvent) => {
    e.stopPropagation();
  }, []);

  return (
    <form 
      onSubmit={handleFormSubmit} 
      className="p-4 border-t bg-background shrink-0"
      style={{
        paddingBottom: isMobile ? 'max(1rem, env(safe-area-inset-bottom, 0px))' : '1rem'
      }}
      onTouchStart={handleFormTouchStart}
      onTouchMove={handleTouchMove}
    >
      {selectedFile && filePreview && (
        <ImagePreview
          filePreview={filePreview}
          isUploading={isUploading}
          onRemove={onRemoveFile}
        />
      )}
      
      <div 
        className="flex items-end gap-2"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onMouseDown={handleMouseDown}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept="image/*"
          onChange={onFileSelect}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            isInteractingRef.current = true;
            document.getElementById('file-upload')?.click();
            setTimeout(() => {
              isInteractingRef.current = false;
            }, 100);
          }}
          onTouchStart={(e) => {
            e.stopPropagation();
            isInteractingRef.current = true;
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            isInteractingRef.current = true;
          }}
          disabled={isUploading}
          data-testid="button-attachment"
        >
          <Paperclip className="h-5 w-5" />
        </Button>
        
        <div 
          className="flex-1 relative"
          onTouchStart={handleTouchStart}
          onMouseDown={handleMouseDown}
        >
          <Textarea
            ref={textareaRef}
            value={messageContent}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={selectedFile ? "Add a caption (optional)..." : "Type a message..."}
            className="min-h-[40px] max-h-[120px] resize-none pr-10"
            rows={1}
            data-testid="input-message"
            inputMode="text"
            enterKeyHint="send"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onClick={handleClick}
          />
          
          <Popover
            onOpenChange={(open) => {
              isInteractingRef.current = open;
              if (!open && isMobile) {
                setTimeout(() => {
                  isInteractingRef.current = false;
                  textareaRef.current?.focus();
                }, 50);
              }
            }}
          >
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 bottom-1 h-8 w-8"
                data-testid="button-emoji"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  isInteractingRef.current = true;
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  isInteractingRef.current = true;
                }}
              >
                <Smile className="h-5 w-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-72" 
              align="end"
              onOpenAutoFocus={(e) => {
                if (isMobile) {
                  e.preventDefault();
                }
              }}
              onCloseAutoFocus={(e) => {
                if (isMobile) {
                  e.preventDefault();
                  textareaRef.current?.focus();
                }
              }}
            >
              <EmojiPicker onSelect={handleEmojiSelectInternal} />
            </PopoverContent>
          </Popover>
        </div>
        
        <Button
          type="submit"
          size="icon"
          disabled={(!messageContent.trim() && !selectedFile) || isSending || isUploading}
          className="shrink-0"
          data-testid="button-send-message"
          onTouchStart={(e) => {
            e.stopPropagation();
            isInteractingRef.current = true;
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
            if (isMobile) {
              e.preventDefault();
              isInteractingRef.current = true;
              const form = e.currentTarget.closest('form');
              if (form) {
                form.requestSubmit();
              }
              setTimeout(() => {
                isInteractingRef.current = false;
                textareaRef.current?.focus();
              }, 50);
            }
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            isInteractingRef.current = true;
          }}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
