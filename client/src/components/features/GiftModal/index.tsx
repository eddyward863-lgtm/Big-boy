import { useState, useMemo } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Coins, Search, Gift, Sparkles, Heart, Star, PartyPopper, Leaf, Coffee, Zap, Gem, Gamepad2, Music, Church, Flag, GraduationCap, PawPrint, Cloud, Rocket, Smile, Crown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ALL_GIFTS, REVENUE_SPLITS, type GiftItem } from "@shared/schema";

interface GiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientId: string;
  recipientName: string;
  contentType?: "post" | "novel" | "product" | "profile" | "chat" | "entertainment" | "hostel";
  contentId?: string;
}

const CATEGORY_ICONS: Record<string, any> = {
  appreciation: Star,
  love: Heart,
  celebration: PartyPopper,
  nature: Leaf,
  food: Coffee,
  motivation: Zap,
  luxury: Gem,
  gaming: Gamepad2,
  music: Music,
  spiritual: Church,
  nigerian_culture: Flag,
  academic: GraduationCap,
  animals: PawPrint,
  weather: Cloud,
  space: Rocket,
  emotions: Smile,
  ultimate: Crown,
};

const CATEGORY_LABELS: Record<string, string> = {
  appreciation: "Appreciation",
  love: "Love",
  celebration: "Celebration",
  nature: "Nature",
  food: "Food & Drinks",
  motivation: "Motivation",
  luxury: "Luxury",
  gaming: "Gaming",
  music: "Music",
  spiritual: "Spiritual",
  nigerian_culture: "Nigerian",
  academic: "Academic",
  animals: "Animals",
  weather: "Weather",
  space: "Space",
  emotions: "Emotions",
  ultimate: "Ultimate",
};

export function GiftModal({ 
  isOpen, 
  onClose, 
  recipientId, 
  recipientName,
  contentType,
  contentId 
}: GiftModalProps) {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("appreciation");
  const [selectedGift, setSelectedGift] = useState<typeof ALL_GIFTS[number] | null>(null);
  const [message, setMessage] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);

  const { data: walletData } = useQuery<{ balance: number }>({
    queryKey: ["/api/tokens/wallet"],
    enabled: isOpen,
  });

  const filteredGifts = useMemo(() => {
    let gifts = ALL_GIFTS.filter(g => g.category === selectedCategory);
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      gifts = ALL_GIFTS.filter(g => 
        g.name.toLowerCase().includes(query) || 
        g.description.toLowerCase().includes(query)
      );
    }
    return gifts.sort((a, b) => a.price - b.price);
  }, [selectedCategory, searchQuery]);

  const sendGiftMutation = useMutation({
    mutationFn: async (data: {
      giftName: string;
      giftPrice: number;
      recipientId: string;
      message?: string;
      isAnonymous: boolean;
      contentType?: string;
      contentId?: string;
    }) => {
      const res = await apiRequest("POST", "/api/gifts/send", data);
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Gift Sent!",
        description: `Successfully sent ${selectedGift?.name} to ${recipientName}`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/transactions"] });
      setSelectedGift(null);
      setMessage("");
      setShowConfirmation(false);
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send gift",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSendGift = () => {
    if (!selectedGift) return;
    
    if (!walletData || walletData.balance < selectedGift.price) {
      toast({
        title: "Insufficient tokens",
        description: "You don't have enough tokens to send this gift",
        variant: "destructive",
      });
      return;
    }

    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    sendGiftMutation.mutate({
      giftName: selectedGift.name,
      giftPrice: selectedGift.price,
      recipientId,
      message: message.trim() || undefined,
      isAnonymous,
      contentType,
      contentId,
    });
  };

  const creatorShare = selectedGift ? Math.floor(selectedGift.price * REVENUE_SPLITS.gifts.creator / 100) : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5" />
            Send Gift to {recipientName}
          </DialogTitle>
          <DialogDescription>
            Choose a gift to show your appreciation. The creator receives {REVENUE_SPLITS.gifts.creator}% of the gift value.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between py-2 border-b">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">Your Balance:</span>
            <Badge variant="secondary">{walletData?.balance?.toLocaleString() || 0} tokens</Badge>
          </div>
          <div className="relative w-48">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search gifts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm"
              data-testid="input-gift-search"
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {showConfirmation && selectedGift ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col gap-4 p-4"
            >
              <div className="text-center py-4">
                <div className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold">{selectedGift.name}</h3>
                <p className="text-muted-foreground text-sm mt-1">{selectedGift.description}</p>
                <div className="flex items-center justify-center gap-2 mt-3">
                  <Badge variant="outline" className="text-lg">
                    <Coins className="w-4 h-4 mr-1" />
                    {selectedGift.price.toLocaleString()} tokens
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {recipientName} will receive {creatorShare.toLocaleString()} tokens
                </p>
              </div>

              <div className="space-y-3">
                <Textarea
                  placeholder="Add a message (optional)"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={200}
                  className="resize-none"
                  data-testid="input-gift-message"
                />
                <div className="flex items-center justify-between">
                  <Label htmlFor="anonymous" className="text-sm">Send anonymously</Label>
                  <Switch
                    id="anonymous"
                    checked={isAnonymous}
                    onCheckedChange={setIsAnonymous}
                    data-testid="switch-anonymous"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-auto">
                <Button 
                  variant="outline" 
                  onClick={() => setShowConfirmation(false)} 
                  className="flex-1"
                  data-testid="button-back"
                >
                  Back
                </Button>
                <Button 
                  onClick={handleSendGift}
                  disabled={sendGiftMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                  data-testid="button-confirm-gift"
                >
                  {sendGiftMutation.isPending ? "Sending..." : "Confirm & Send"}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="flex-1 flex flex-col">
                <ScrollArea className="w-full whitespace-nowrap">
                  <TabsList className="flex w-max gap-1 p-1">
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
                      const Icon = CATEGORY_ICONS[key];
                      return (
                        <TabsTrigger 
                          key={key} 
                          value={key}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-xs"
                          data-testid={`tab-category-${key}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {label}
                        </TabsTrigger>
                      );
                    })}
                  </TabsList>
                </ScrollArea>

                <ScrollArea className="flex-1 mt-3">
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-1">
                    {filteredGifts.map((gift, idx) => {
                      const isSelected = selectedGift?.name === gift.name;
                      const canAfford = walletData && walletData.balance >= gift.price;
                      
                      return (
                        <motion.button
                          key={gift.name}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.02 }}
                          onClick={() => canAfford && setSelectedGift(gift)}
                          disabled={!canAfford}
                          className={`
                            relative flex flex-col items-center gap-1 p-3 rounded-lg border transition-all
                            ${isSelected 
                              ? "border-yellow-500 bg-yellow-500/10 ring-2 ring-yellow-500/20" 
                              : "border-border hover-elevate"
                            }
                            ${!canAfford ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                          `}
                          data-testid={`button-gift-${gift.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {gift.tier === "ultimate" && (
                            <div className="absolute -top-1 -right-1">
                              <Crown className="w-4 h-4 text-yellow-500" />
                            </div>
                          )}
                          <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center
                            ${gift.tier === "ultimate" 
                              ? "bg-gradient-to-br from-purple-500 via-pink-500 to-yellow-500" 
                              : gift.tier === "large"
                                ? "bg-gradient-to-br from-yellow-400 to-orange-500"
                                : gift.tier === "medium"
                                  ? "bg-gradient-to-br from-blue-400 to-purple-500"
                                  : "bg-gradient-to-br from-green-400 to-blue-500"
                            }
                          `}>
                            <Sparkles className="w-5 h-5 text-white" />
                          </div>
                          <span className="text-xs font-medium text-center line-clamp-1">{gift.name}</span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Coins className="w-3 h-3" />
                            {gift.price >= 1000000 
                              ? `${(gift.price / 1000000).toFixed(1)}M`
                              : gift.price >= 1000 
                                ? `${(gift.price / 1000).toFixed(0)}k`
                                : gift.price
                            }
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </Tabs>

              <div className="border-t pt-3 mt-2">
                <Button 
                  onClick={handleSendGift}
                  disabled={!selectedGift || sendGiftMutation.isPending}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                  data-testid="button-send-gift"
                >
                  {selectedGift ? (
                    <>
                      Send {selectedGift.name} ({selectedGift.price.toLocaleString()} tokens)
                    </>
                  ) : (
                    "Select a gift"
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

export function GiftButton({
  recipientId,
  recipientName,
  contentType,
  contentId,
  variant = "ghost",
  size = "icon",
  className = "",
}: {
  recipientId: string;
  recipientName: string;
  contentType?: "post" | "novel" | "product" | "profile" | "chat" | "entertainment" | "hostel";
  contentId?: string;
  variant?: "default" | "ghost" | "outline" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setIsOpen(true)}
        className={className}
        data-testid={`button-gift-${recipientId}`}
      >
        <Gift className="w-4 h-4" />
      </Button>
      <GiftModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        recipientId={recipientId}
        recipientName={recipientName}
        contentType={contentType}
        contentId={contentId}
      />
    </>
  );
}
