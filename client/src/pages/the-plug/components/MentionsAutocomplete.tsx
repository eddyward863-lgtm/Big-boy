import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import type { User } from "@shared/schema";

interface MentionsAutocompleteProps {
  inputValue: string;
  cursorPosition: number;
  onSelect: (username: string) => void;
  containerRef: React.RefObject<HTMLElement>;
}

function getInitials(firstName?: string | null, lastName?: string | null): string {
  const first = firstName?.[0] || "";
  const last = lastName?.[0] || "";
  return (first + last).toUpperCase() || "U";
}

function getUsername(user: User): string {
  return user.username || user.email?.split("@")[0] || "user";
}

export function MentionsAutocomplete({
  inputValue,
  cursorPosition,
  onSelect,
  containerRef,
}: MentionsAutocompleteProps) {
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const textBeforeCursor = inputValue.slice(0, cursorPosition);
    const match = textBeforeCursor.match(/@(\w*)$/);
    
    if (match) {
      setMentionQuery(match[1]);
    } else {
      setMentionQuery(null);
    }
  }, [inputValue, cursorPosition]);

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ["/api/users/search", { q: mentionQuery }],
    enabled: mentionQuery !== null && mentionQuery.length >= 1,
  });

  const handleSelect = useCallback((user: User) => {
    const username = getUsername(user);
    onSelect(username);
    setMentionQuery(null);
  }, [onSelect]);

  if (mentionQuery === null || (users?.length === 0 && !isLoading)) {
    return null;
  }

  return (
    <AnimatePresence>
      {(isLoading || (users && users.length > 0)) && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          className="absolute left-0 right-0 z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border bg-popover shadow-lg"
          data-testid="mentions-autocomplete-dropdown"
        >
          {isLoading ? (
            <div className="p-2 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-2 p-2">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-2 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-1">
              {users?.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelect(user)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors text-left"
                  data-testid={`mention-suggestion-${user.id}`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      @{getUsername(user)}
                    </p>
                  </div>
                  {user.isVerified && (
                    <span className="text-primary text-xs">Verified</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
