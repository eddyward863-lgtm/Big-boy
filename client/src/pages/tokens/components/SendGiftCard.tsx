import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gift, 
  Heart, 
  PartyPopper, 
  HandHeart, 
  Sparkles, 
  Crown,
  Search,
  Loader2,
  User,
  X,
  Send,
  Info
} from "lucide-react";
import { useGiftItems, useSendGift, useUserSearch, useTokenWallet, useTokenConfig, type GiftItem, type SearchedUser } from "../hooks/useTokens";
import { useToast } from "@/hooks/use-toast";

const GIFT_CATEGORIES = [
  { id: "all", label: "All", icon: Gift },
  { id: "appreciation", label: "Thanks", icon: HandHeart },
  { id: "love", label: "Love", icon: Heart },
  { id: "celebration", label: "Celebrate", icon: PartyPopper },
  { id: "motivation", label: "Motivation", icon: Sparkles },
  { id: "luxury", label: "Luxury", icon: Crown },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case "appreciation": return <HandHeart className="h-3 w-3" />;
    case "love": return <Heart className="h-3 w-3" />;
    case "celebration": return <PartyPopper className="h-3 w-3" />;
    case "motivation": return <Sparkles className="h-3 w-3" />;
    case "luxury": return <Crown className="h-3 w-3" />;
    case "nature": return <Sparkles className="h-3 w-3" />;
    case "food": return <Gift className="h-3 w-3" />;
    case "gaming": return <Sparkles className="h-3 w-3" />;
    case "music": return <Sparkles className="h-3 w-3" />;
    case "spiritual": return <Crown className="h-3 w-3" />;
    case "nigerian_culture": return <HandHeart className="h-3 w-3" />;
    case "academic": return <Gift className="h-3 w-3" />;
    default: return <Gift className="h-3 w-3" />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case "appreciation": return "bg-blue-500/10 text-blue-500";
    case "love": return "bg-pink-500/10 text-pink-500";
    case "celebration": return "bg-amber-500/10 text-amber-500";
    case "motivation": return "bg-green-500/10 text-green-500";
    case "luxury": return "bg-purple-500/10 text-purple-500";
    case "nature": return "bg-emerald-500/10 text-emerald-500";
    case "food": return "bg-orange-500/10 text-orange-500";
    case "gaming": return "bg-indigo-500/10 text-indigo-500";
    case "music": return "bg-violet-500/10 text-violet-500";
    case "spiritual": return "bg-yellow-500/10 text-yellow-600";
    case "nigerian_culture": return "bg-green-600/10 text-green-600";
    case "academic": return "bg-cyan-500/10 text-cyan-600";
    default: return "bg-muted text-muted-foreground";
  }
};

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function SendGiftCard() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null);
  const [recipientSearch, setRecipientSearch] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState<SearchedUser | null>(null);
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [showUserResults, setShowUserResults] = useState(false);

  const { toast } = useToast();
  const { data: gifts, isLoading: giftsLoading } = useGiftItems();
  const { data: wallet } = useTokenWallet();
  const { data: config } = useTokenConfig();
  const sendGiftMutation = useSendGift();

  const debouncedSearch = useDebouncedValue(recipientSearch, 300);
  const { data: searchResults, isLoading: searchLoading } = useUserSearch(debouncedSearch);

  const filteredGifts = useMemo(() => {
    if (!gifts) return [];
    if (selectedCategory === "all") return gifts.filter(g => g.isActive);
    return gifts.filter(g => g.category === selectedCategory && g.isActive);
  }, [gifts, selectedCategory]);

  const platformFee = selectedGift ? Math.floor(selectedGift.price * 0.3) : 0;
  const creatorShare = selectedGift ? selectedGift.price - platformFee : 0;
  const hasEnoughBalance = wallet && selectedGift ? wallet.balance >= selectedGift.price : false;

  const handleSelectRecipient = (user: SearchedUser) => {
    setSelectedRecipient(user);
    setRecipientSearch("");
    setShowUserResults(false);
  };

  const handleClearRecipient = () => {
    setSelectedRecipient(null);
    setRecipientSearch("");
  };

  const handleSendGift = async () => {
    if (!selectedGift || !selectedRecipient) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please select a gift and recipient",
      });
      return;
    }

    if (!hasEnoughBalance) {
      toast({
        variant: "destructive",
        title: "Insufficient Tokens",
        description: `You need ${selectedGift.price.toLocaleString()} tokens but only have ${(wallet?.balance || 0).toLocaleString()}`,
      });
      return;
    }

    try {
      await sendGiftMutation.mutateAsync({
        recipientId: selectedRecipient.id,
        giftItemId: selectedGift.id,
        message: message.trim() || undefined,
        isAnonymous,
      });

      toast({
        title: "Gift Sent!",
        description: `You sent a ${selectedGift.name} to ${selectedRecipient.firstName}${isAnonymous ? " anonymously" : ""}`,
      });

      setSelectedGift(null);
      setSelectedRecipient(null);
      setMessage("");
      setIsAnonymous(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to Send Gift",
        description: error.message || "Please try again later",
      });
    }
  };

  if (giftsLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-pink-500" />
          Send a Gift
        </CardTitle>
        <CardDescription>
          Show appreciation to creators with token gifts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="w-full flex-wrap h-auto gap-1 p-1">
            {GIFT_CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className="text-xs gap-1"
                data-testid={`tab-category-${cat.id}`}
              >
                <cat.icon className="h-3 w-3" />
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div>
          <Label className="mb-2 block">Select a Gift</Label>
          <ScrollArea className="h-[180px]">
            <div className="grid grid-cols-3 gap-2">
              {filteredGifts.map((gift) => (
                <button
                  key={gift.id}
                  onClick={() => setSelectedGift(gift)}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    selectedGift?.id === gift.id
                      ? "border-primary bg-primary/10 ring-2 ring-primary"
                      : "border-border hover-elevate"
                  }`}
                  data-testid={`gift-item-${gift.id}`}
                >
                  <div className="text-2xl mb-1">{gift.icon}</div>
                  <p className="text-xs font-medium truncate">{gift.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {gift.price.toLocaleString()} tokens
                  </p>
                  <Badge 
                    variant="secondary" 
                    className={`mt-1 text-[10px] ${getCategoryColor(gift.category)}`}
                  >
                    {getCategoryIcon(gift.category)}
                    <span className="ml-1 capitalize">{gift.category}</span>
                  </Badge>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        <div className="space-y-2">
          <Label>Recipient</Label>
          {selectedRecipient ? (
            <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
              <Avatar className="h-10 w-10">
                <AvatarImage src={selectedRecipient.profileImageUrl || undefined} />
                <AvatarFallback>
                  {selectedRecipient.firstName?.[0]}{selectedRecipient.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-medium">
                  {selectedRecipient.firstName} {selectedRecipient.lastName}
                </p>
                <p className="text-xs text-muted-foreground">
                  @{selectedRecipient.username || selectedRecipient.email.split("@")[0]}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleClearRecipient}
                data-testid="button-clear-recipient"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={recipientSearch}
                  onChange={(e) => {
                    setRecipientSearch(e.target.value);
                    setShowUserResults(true);
                  }}
                  onFocus={() => setShowUserResults(true)}
                  className="pl-9"
                  data-testid="input-recipient-search"
                />
                {searchLoading && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {showUserResults && recipientSearch.length >= 2 && (
                <div className="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {searchLoading ? (
                    <div className="p-4 text-center text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                      Searching...
                    </div>
                  ) : searchResults && searchResults.length > 0 ? (
                    searchResults.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => handleSelectRecipient(user)}
                        className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors text-left"
                        data-testid={`user-result-${user.id}`}
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {user.firstName?.[0]}{user.lastName?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            @{user.username || user.email.split("@")[0]}
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      No users found
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">
            Message <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="message"
            placeholder="Add a personal message..."
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 200))}
            className="resize-none"
            rows={2}
            data-testid="input-gift-message"
          />
          <p className="text-xs text-muted-foreground text-right">
            {message.length}/200
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="anonymous"
            checked={isAnonymous}
            onCheckedChange={(checked) => setIsAnonymous(checked as boolean)}
            data-testid="checkbox-anonymous"
          />
          <Label htmlFor="anonymous" className="text-sm cursor-pointer">
            Send anonymously
          </Label>
        </div>

        {selectedGift && (
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Gift Price</span>
              <span className="font-medium">{selectedGift.price.toLocaleString()} tokens</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <Info className="h-3 w-3" />
                Platform Fee ({config?.platformFeePercent || 30}%)
              </span>
              <span className="text-muted-foreground">{platformFee.toLocaleString()} tokens</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Creator Receives ({config?.creatorSharePercent || 70}%)</span>
              <span className="font-medium text-green-600">{creatorShare.toLocaleString()} tokens</span>
            </div>
            <div className="border-t pt-2 flex justify-between">
              <span className="font-medium">You Pay</span>
              <span className="font-bold text-lg text-primary">{selectedGift.price.toLocaleString()} tokens</span>
            </div>
            {wallet && (
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Your Balance</span>
                <span className={hasEnoughBalance ? "text-green-600" : "text-destructive"}>
                  {wallet.balance.toLocaleString()} tokens
                </span>
              </div>
            )}
          </div>
        )}

        <Button
          onClick={handleSendGift}
          disabled={!selectedGift || !selectedRecipient || !hasEnoughBalance || sendGiftMutation.isPending}
          className="w-full"
          size="lg"
          data-testid="button-send-gift"
        >
          {sendGiftMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send Gift
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
