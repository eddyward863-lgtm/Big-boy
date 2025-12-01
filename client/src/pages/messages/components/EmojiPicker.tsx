import { useState, useCallback, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Clock, Smile, Heart, ThumbsUp, Sparkles, Coffee, Flag } from "lucide-react";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

const RECENT_EMOJIS_KEY = "recent_emojis";
const MAX_RECENT_EMOJIS = 24;

const EMOJI_CATEGORIES = [
  {
    id: "recent",
    name: "Recent",
    icon: Clock,
    emojis: [],
  },
  {
    id: "smileys",
    name: "Smileys",
    icon: Smile,
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "🙃", "😉", "😊",
      "😇", "🥰", "😍", "🤩", "😘", "😗", "☺️", "😚", "😙", "🥲", "😋", "😛",
      "😜", "🤪", "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "🤨", "😐", "😑",
      "😶", "😏", "😒", "🙄", "😬", "🤥", "😌", "😔", "😪", "🤤", "😴", "😷",
    ],
  },
  {
    id: "gestures",
    name: "Gestures",
    icon: ThumbsUp,
    emojis: [
      "👍", "👎", "👊", "✊", "🤛", "🤜", "🤞", "✌️", "🤟", "🤘", "👌", "🤌",
      "🤏", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐", "🖖", "👋", "🤙",
      "💪", "🦾", "🙏", "👏", "🤝", "🙌", "👐", "🤲", "🤷", "🙋", "🙆", "🙅",
    ],
  },
  {
    id: "hearts",
    name: "Hearts",
    icon: Heart,
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕",
      "💞", "💓", "💗", "💖", "💘", "💝", "💟", "♥️", "🫶", "💑", "💏", "😍",
    ],
  },
  {
    id: "activities",
    name: "Activities",
    icon: Sparkles,
    emojis: [
      "🎉", "🎊", "🎈", "🎁", "🎀", "🏆", "🥇", "🥈", "🥉", "⚽", "🏀", "🏈",
      "⚾", "🥎", "🎾", "🏐", "🏉", "🎱", "🏓", "🏸", "🥊", "🎮", "🎲", "♟️",
      "🎭", "🎨", "🎬", "🎤", "🎧", "🎼", "🎵", "🎶", "📱", "💻", "📦", "💰",
    ],
  },
  {
    id: "food",
    name: "Food",
    icon: Coffee,
    emojis: [
      "🍕", "🍔", "🍟", "🌭", "🍿", "🧂", "🥓", "🥚", "🍳", "🧇", "🥞", "🧈",
      "🍞", "🥐", "🥖", "🫓", "🥨", "🥯", "🥗", "🍝", "🍜", "🍲", "🍛", "🍣",
      "🍱", "🍙", "🍚", "🍘", "🍥", "🥮", "🍧", "🍨", "🍦", "🥧", "🧁", "🍰",
      "☕", "🍵", "🧃", "🥤", "🍶", "🍺", "🍻", "🥂", "🍷", "🥃", "🍸", "🍹",
    ],
  },
  {
    id: "symbols",
    name: "Symbols",
    icon: Flag,
    emojis: [
      "✅", "❌", "❓", "❗", "⭐", "🌟", "💫", "✨", "⚡", "🔥", "💥", "💯",
      "🆗", "🆕", "🆓", "🔝", "🔜", "🔚", "🔙", "🔛", "🔄", "🔃", "💲", "💱",
      "©️", "®️", "™️", "🔊", "🔇", "📢", "🔔", "🔕", "🎵", "🎶", "💬", "💭",
    ],
  },
];

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(RECENT_EMOJIS_KEY);
    if (stored) {
      try {
        setRecentEmojis(JSON.parse(stored));
      } catch {
        setRecentEmojis([]);
      }
    }
  }, []);

  const saveRecentEmoji = useCallback((emoji: string) => {
    setRecentEmojis((prev) => {
      const filtered = prev.filter((e) => e !== emoji);
      const updated = [emoji, ...filtered].slice(0, MAX_RECENT_EMOJIS);
      localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const handleSelect = useCallback((emoji: string) => {
    saveRecentEmoji(emoji);
    onSelect(emoji);
  }, [onSelect, saveRecentEmoji]);

  const allEmojis = useMemo(() => {
    return EMOJI_CATEGORIES.flatMap((cat) => cat.emojis);
  }, []);

  const filteredEmojis = useMemo(() => {
    if (!searchQuery.trim()) return null;
    const query = searchQuery.toLowerCase();
    return allEmojis.filter((emoji) => {
      return emoji.includes(query);
    });
  }, [searchQuery, allEmojis]);

  const categoriesWithRecent = useMemo(() => {
    return EMOJI_CATEGORIES.map((cat) => {
      if (cat.id === "recent") {
        return { ...cat, emojis: recentEmojis };
      }
      return cat;
    });
  }, [recentEmojis]);

  return (
    <div className="w-full" data-testid="picker-emoji">
      <div className="relative mb-3">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search emoji..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8 h-8 text-sm"
          data-testid="input-emoji-search"
        />
      </div>

      {filteredEmojis ? (
        <ScrollArea className="h-48">
          <div className="grid grid-cols-8 gap-0.5">
            {filteredEmojis.length > 0 ? (
              filteredEmojis.map((emoji, index) => (
                <button
                  key={`search-${emoji}-${index}`}
                  onClick={() => handleSelect(emoji)}
                  className="w-8 h-8 flex items-center justify-center text-lg hover-elevate rounded"
                  data-testid={`button-emoji-${emoji}`}
                >
                  {emoji}
                </button>
              ))
            ) : (
              <div className="col-span-8 py-8 text-center text-sm text-muted-foreground">
                No emoji found
              </div>
            )}
          </div>
        </ScrollArea>
      ) : (
        <Tabs defaultValue={recentEmojis.length > 0 ? "recent" : "smileys"} className="w-full">
          <TabsList className="w-full h-auto flex-wrap justify-start gap-0 p-0.5 bg-muted/50 mb-2">
            {categoriesWithRecent.map((category) => {
              if (category.id === "recent" && recentEmojis.length === 0) return null;
              const Icon = category.icon;
              return (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="p-1.5"
                  data-testid={`tab-emoji-${category.id}`}
                >
                  <Icon className="h-4 w-4" />
                </TabsTrigger>
              );
            })}
          </TabsList>

          {categoriesWithRecent.map((category) => {
            if (category.id === "recent" && recentEmojis.length === 0) return null;
            return (
              <TabsContent key={category.id} value={category.id} className="mt-0">
                <ScrollArea className="h-40">
                  <p className="text-xs text-muted-foreground mb-1.5">{category.name}</p>
                  <div className="grid grid-cols-8 gap-0.5">
                    {category.emojis.map((emoji, index) => (
                      <button
                        key={`${category.id}-${emoji}-${index}`}
                        onClick={() => handleSelect(emoji)}
                        className="w-8 h-8 flex items-center justify-center text-lg hover-elevate rounded"
                        data-testid={`button-emoji-${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
            );
          })}
        </Tabs>
      )}
    </div>
  );
}
