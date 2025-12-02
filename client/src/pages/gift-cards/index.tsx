import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Gift, 
  PartyPopper, 
  Heart, 
  GraduationCap, 
  Snowflake, 
  Sparkles, 
  Send, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Copy,
  Search,
  ArrowRight,
  Loader2,
  ChevronLeft,
  HandHeart,
  Crown
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

type GiftCardDesign = "birthday" | "christmas" | "graduation" | "love" | "thank-you" | "celebration" | "support" | "premium";
type GiftCardStatus = "pending" | "redeemed" | "expired";

interface GiftCard {
  id: string;
  senderId: string;
  recipientId: string | null;
  amount: number;
  message: string | null;
  design: GiftCardDesign;
  status: GiftCardStatus;
  code: string;
  createdAt: string;
  redeemedAt: string | null;
  expiresAt: string;
  sender?: {
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
  recipient?: {
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
}

interface User {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  email: string | null;
  profileImageUrl: string | null;
}

const GIFT_CARD_AMOUNTS = [10000, 25000, 50000, 100000];

const DESIGN_CONFIG: Record<GiftCardDesign, { 
  label: string; 
  icon: typeof Gift; 
  gradient: string;
  bgPattern: string;
  textColor: string;
}> = {
  birthday: {
    label: "Birthday",
    icon: PartyPopper,
    gradient: "from-pink-500 via-purple-500 to-indigo-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  christmas: {
    label: "Christmas",
    icon: Snowflake,
    gradient: "from-red-600 via-green-600 to-red-600",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  graduation: {
    label: "Graduation",
    icon: GraduationCap,
    gradient: "from-blue-600 via-indigo-600 to-purple-600",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  love: {
    label: "Love",
    icon: Heart,
    gradient: "from-rose-500 via-pink-500 to-red-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  "thank-you": {
    label: "Thank You",
    icon: Sparkles,
    gradient: "from-amber-500 via-orange-500 to-yellow-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  celebration: {
    label: "Celebration",
    icon: Gift,
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  support: {
    label: "Support",
    icon: HandHeart,
    gradient: "from-violet-500 via-purple-500 to-fuchsia-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
  premium: {
    label: "Premium",
    icon: Crown,
    gradient: "from-yellow-500 via-amber-500 to-orange-500",
    bgPattern: "bg-gradient-to-br",
    textColor: "text-white",
  },
};

function Confetti({ show }: { show: boolean }) {
  if (!show) return null;

  const confettiPieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 2}s`,
    color: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'][Math.floor(Math.random() * 7)],
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confettiPieces.map((piece) => (
        <motion.div
          key={piece.id}
          className="absolute w-3 h-3 rounded-sm"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            top: -20,
          }}
          initial={{ y: -20, rotate: 0, opacity: 1 }}
          animate={{
            y: "100vh",
            rotate: 720,
            opacity: 0,
          }}
          transition={{
            duration: 3,
            delay: parseFloat(piece.animationDelay),
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

function GiftCardPreview({ 
  design, 
  amount, 
  message,
  senderName,
  code,
  status,
  expiresAt,
  isCompact = false,
}: { 
  design: GiftCardDesign;
  amount: number;
  message?: string | null;
  senderName?: string;
  code?: string;
  status?: GiftCardStatus;
  expiresAt?: string;
  isCompact?: boolean;
}) {
  const config = DESIGN_CONFIG[design];
  const Icon = config.icon;

  return (
    <div 
      className={`relative overflow-hidden rounded-md ${config.bgPattern} ${config.gradient} ${
        isCompact ? 'p-3' : 'p-6'
      }`}
    >
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-2 right-2">
          <Icon className={isCompact ? "w-8 h-8" : "w-16 h-16"} />
        </div>
        <div className="absolute bottom-2 left-2 rotate-12">
          <Icon className={isCompact ? "w-6 h-6" : "w-12 h-12"} />
        </div>
      </div>

      <div className={`relative z-10 ${config.textColor}`}>
        <div className="flex items-center gap-2 mb-2">
          <Gift className={isCompact ? "w-4 h-4" : "w-5 h-5"} />
          <span className={`font-semibold ${isCompact ? 'text-xs' : 'text-sm'}`}>EKSU Gift Card</span>
        </div>
        
        <div className={`font-bold ${isCompact ? 'text-xl mb-1' : 'text-3xl mb-2'}`}>
          {amount.toLocaleString()} Tokens
        </div>

        {!isCompact && (
          <>
            {message && (
              <p className="text-sm opacity-90 mb-3 line-clamp-2 italic">"{message}"</p>
            )}
            
            {senderName && (
              <p className="text-xs opacity-80">From: {senderName}</p>
            )}
          </>
        )}

        {code && (
          <div className={`mt-2 ${isCompact ? 'text-xs' : 'text-sm'} font-mono bg-white/20 rounded px-2 py-1 inline-block`}>
            {code}
          </div>
        )}

        <div className="flex items-center gap-2 mt-2">
          <Badge 
            variant="outline" 
            className={`border-white/50 text-white ${isCompact ? 'text-[10px] px-1 py-0' : ''}`}
          >
            {config.label}
          </Badge>
          {status && (
            <Badge 
              variant={status === 'redeemed' ? 'default' : status === 'expired' ? 'destructive' : 'secondary'}
              className={isCompact ? 'text-[10px] px-1 py-0' : ''}
            >
              {status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
              {status === 'redeemed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
              {status === 'expired' && <XCircle className="w-3 h-3 mr-1" />}
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
          )}
        </div>

        {expiresAt && status === 'pending' && !isCompact && (
          <p className="text-xs opacity-70 mt-2">
            Expires: {format(new Date(expiresAt), 'MMM dd, yyyy')}
          </p>
        )}
      </div>
    </div>
  );
}

function SendGiftCardTab() {
  const { toast } = useToast();
  const [selectedDesign, setSelectedDesign] = useState<GiftCardDesign>("celebration");
  const [selectedAmount, setSelectedAmount] = useState<number>(10000);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecipient, setSelectedRecipient] = useState<User | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [createdGiftCard, setCreatedGiftCard] = useState<GiftCard | null>(null);

  const { data: wallet } = useQuery<{ balance: number }>({
    queryKey: ["/api/tokens/wallet"],
  });

  const { data: searchResults, isLoading: isSearching } = useQuery<User[]>({
    queryKey: ["/api/users/search", searchQuery],
    enabled: searchQuery.length >= 2,
  });

  const createGiftCardMutation = useMutation({
    mutationFn: async (data: { amount: number; design: string; message?: string; recipientId?: string }) => {
      const response = await apiRequest("POST", "/api/gift-cards", data);
      return response.json();
    },
    onSuccess: (data) => {
      setCreatedGiftCard(data);
      setShowConfetti(true);
      setShowSuccessDialog(true);
      setTimeout(() => setShowConfetti(false), 4000);
      
      queryClient.invalidateQueries({ queryKey: ["/api/gift-cards/sent"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
      
      setMessage("");
      setSelectedRecipient(null);
      setSearchQuery("");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create gift card",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });

  const handleCreateGiftCard = () => {
    createGiftCardMutation.mutate({
      amount: selectedAmount,
      design: selectedDesign,
      message: message || undefined,
      recipientId: selectedRecipient?.id,
    });
  };

  const handleCopyCode = () => {
    if (createdGiftCard?.code) {
      navigator.clipboard.writeText(createdGiftCard.code);
      toast({
        title: "Code copied!",
        description: "Gift card code copied to clipboard",
      });
    }
  };

  const canAfford = (wallet?.balance || 0) >= selectedAmount;

  return (
    <>
      <Confetti show={showConfetti} />
      
      <div className="space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Choose a Design
            </CardTitle>
            <CardDescription>Select a theme for your gift card</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {(Object.keys(DESIGN_CONFIG) as GiftCardDesign[]).map((design) => {
                const config = DESIGN_CONFIG[design];
                const Icon = config.icon;
                const isSelected = selectedDesign === design;
                
                return (
                  <button
                    key={design}
                    onClick={() => setSelectedDesign(design)}
                    className={`relative p-4 rounded-md text-left transition-all ${
                      config.bgPattern
                    } ${config.gradient} ${
                      isSelected 
                        ? 'ring-2 ring-offset-2 ring-primary' 
                        : 'opacity-80'
                    }`}
                    data-testid={`design-${design}`}
                  >
                    <Icon className="w-6 h-6 text-white mb-2" />
                    <span className="text-sm font-medium text-white">{config.label}</span>
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              Select Amount
            </CardTitle>
            <CardDescription>
              Your balance: {(wallet?.balance || 0).toLocaleString()} tokens
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {GIFT_CARD_AMOUNTS.map((amount) => {
                const isSelected = selectedAmount === amount;
                const affordable = (wallet?.balance || 0) >= amount;
                
                return (
                  <button
                    key={amount}
                    onClick={() => setSelectedAmount(amount)}
                    disabled={!affordable}
                    className={`p-4 rounded-md border-2 transition-all ${
                      isSelected 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border'
                    } ${!affordable ? 'opacity-50 cursor-not-allowed' : ''}`}
                    data-testid={`amount-${amount}`}
                  >
                    <div className="text-xl font-bold">{(amount / 1000).toFixed(0)}K</div>
                    <div className="text-xs text-muted-foreground">{amount.toLocaleString()} tokens</div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              Send To (Optional)
            </CardTitle>
            <CardDescription>
              You can send directly to someone or share the code later
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedRecipient ? (
              <div className="flex items-center justify-between p-3 bg-muted rounded-md">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={selectedRecipient.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {(selectedRecipient.firstName?.[0] || selectedRecipient.username?.[0] || '?').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {selectedRecipient.firstName} {selectedRecipient.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      @{selectedRecipient.username || selectedRecipient.email}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSelectedRecipient(null);
                    setSearchQuery("");
                  }}
                  data-testid="button-clear-recipient"
                >
                  Change
                </Button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or username..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-recipient-search"
                />
                
                {searchQuery.length >= 2 && (
                  <div className="absolute z-10 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {isSearching ? (
                      <div className="p-3 text-center text-muted-foreground">
                        <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                      </div>
                    ) : searchResults && searchResults.length > 0 ? (
                      searchResults.map((user) => (
                        <button
                          key={user.id}
                          onClick={() => {
                            setSelectedRecipient(user);
                            setSearchQuery("");
                          }}
                          className="w-full flex items-center gap-3 p-3 text-left hover-elevate"
                          data-testid={`user-result-${user.id}`}
                        >
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={user.profileImageUrl || undefined} />
                            <AvatarFallback>
                              {(user.firstName?.[0] || user.username?.[0] || '?').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              @{user.username || user.email}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-3 text-center text-muted-foreground text-sm">
                        No users found
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="message">Personal Message (Optional)</Label>
              <Textarea
                id="message"
                placeholder="Write a personal message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                rows={3}
                data-testid="input-message"
              />
              <p className="text-xs text-muted-foreground text-right">
                {message.length}/500
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <GiftCardPreview
              design={selectedDesign}
              amount={selectedAmount}
              message={message || undefined}
              senderName="You"
            />
          </CardContent>
        </Card>

        <Button
          onClick={handleCreateGiftCard}
          disabled={!canAfford || createGiftCardMutation.isPending}
          className="w-full"
          size="lg"
          data-testid="button-create-gift-card"
        >
          {createGiftCardMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating Gift Card...
            </>
          ) : (
            <>
              <Gift className="w-4 h-4 mr-2" />
              Create Gift Card ({selectedAmount.toLocaleString()} Tokens)
            </>
          )}
        </Button>

        {!canAfford && (
          <p className="text-sm text-center text-destructive">
            Insufficient tokens. You need {selectedAmount.toLocaleString()} tokens but have {(wallet?.balance || 0).toLocaleString()}.
          </p>
        )}
      </div>

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              Gift Card Created!
            </DialogTitle>
            <DialogDescription>
              Your gift card has been created successfully.
              {selectedRecipient 
                ? ` It has been sent to ${selectedRecipient.firstName || selectedRecipient.username}.`
                : " Share the code below with the recipient."
              }
            </DialogDescription>
          </DialogHeader>
          
          {createdGiftCard && (
            <div className="space-y-4">
              <GiftCardPreview
                design={createdGiftCard.design}
                amount={createdGiftCard.amount}
                message={createdGiftCard.message}
                code={createdGiftCard.code}
                senderName="You"
              />
              
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={createdGiftCard.code}
                  className="font-mono text-center"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopyCode}
                  data-testid="button-copy-code"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              
              <Button 
                className="w-full" 
                onClick={() => setShowSuccessDialog(false)}
                data-testid="button-close-success"
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function MyGiftCardsTab() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const [redeemCode, setRedeemCode] = useState("");
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);

  const { data: sentCards, isLoading: sentLoading } = useQuery<GiftCard[]>({
    queryKey: ["/api/gift-cards/sent"],
  });

  const { data: receivedCards, isLoading: receivedLoading } = useQuery<GiftCard[]>({
    queryKey: ["/api/gift-cards/received"],
  });

  const redeemMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("POST", `/api/gift-cards/${code}/redeem`);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Gift Card Redeemed!",
        description: `${data.amount.toLocaleString()} tokens added to your wallet.`,
      });
      setShowRedeemDialog(false);
      setRedeemCode("");
      queryClient.invalidateQueries({ queryKey: ["/api/gift-cards/received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tokens/wallet"] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to redeem",
        description: error.message || "Invalid or expired gift card code",
        variant: "destructive",
      });
    },
  });

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Code copied!",
      description: "Gift card code copied to clipboard",
    });
  };

  const cards = activeTab === "sent" ? sentCards : receivedCards;
  const isLoading = activeTab === "sent" ? sentLoading : receivedLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex rounded-md border overflow-hidden">
          <button
            onClick={() => setActiveTab("sent")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "sent" 
                ? "bg-primary text-primary-foreground" 
                : "bg-background"
            }`}
            data-testid="tab-sent"
          >
            Sent
          </button>
          <button
            onClick={() => setActiveTab("received")}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "received" 
                ? "bg-primary text-primary-foreground" 
                : "bg-background"
            }`}
            data-testid="tab-received"
          >
            Received
          </button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowRedeemDialog(true)}
          data-testid="button-redeem-code"
        >
          <ArrowRight className="w-4 h-4 mr-2" />
          Redeem Code
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      ) : !cards || cards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Gift className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-1">No Gift Cards Yet</h3>
            <p className="text-sm text-muted-foreground text-center">
              {activeTab === "sent" 
                ? "You haven't sent any gift cards yet. Send one to brighten someone's day!"
                : "You haven't received any gift cards yet."
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {cards.map((card, index) => {
              const personName = activeTab === "sent"
                ? card.recipient?.firstName 
                  ? `${card.recipient.firstName} ${card.recipient.lastName || ''}`.trim()
                  : "Not specified"
                : card.sender?.firstName
                  ? `${card.sender.firstName} ${card.sender.lastName || ''}`.trim()
                  : "Anonymous";

              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card data-testid={`gift-card-${card.id}`}>
                    <CardContent className="p-4">
                      <div className="flex gap-4">
                        <div className="w-48 flex-shrink-0">
                          <GiftCardPreview
                            design={card.design}
                            amount={card.amount}
                            status={card.status}
                            isCompact
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <p className="font-semibold">
                                {card.amount.toLocaleString()} Tokens
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {activeTab === "sent" ? "To" : "From"}: {personName}
                              </p>
                            </div>
                            {activeTab === "sent" && card.status === "pending" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCopyCode(card.code)}
                                data-testid={`copy-code-${card.id}`}
                              >
                                <Copy className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                          
                          {card.message && (
                            <p className="text-sm text-muted-foreground italic mb-2 line-clamp-2">
                              "{card.message}"
                            </p>
                          )}
                          
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span>Created: {format(new Date(card.createdAt), 'MMM dd, yyyy')}</span>
                            {card.status === "pending" && (
                              <span>Expires: {format(new Date(card.expiresAt), 'MMM dd, yyyy')}</span>
                            )}
                            {card.status === "redeemed" && card.redeemedAt && (
                              <span>Redeemed: {format(new Date(card.redeemedAt), 'MMM dd, yyyy')}</span>
                            )}
                          </div>
                          
                          {activeTab === "sent" && card.status === "pending" && (
                            <div className="mt-2">
                              <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                                {card.code}
                              </code>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <Dialog open={showRedeemDialog} onOpenChange={setShowRedeemDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Redeem Gift Card</DialogTitle>
            <DialogDescription>
              Enter the gift card code to add tokens to your wallet.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="redeem-code">Gift Card Code</Label>
              <Input
                id="redeem-code"
                placeholder="XXXX-XXXX-XXXX-XXXX"
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                className="font-mono text-center"
                data-testid="input-redeem-code"
              />
            </div>
            
            <Button
              onClick={() => redeemMutation.mutate(redeemCode)}
              disabled={!redeemCode || redeemMutation.isPending}
              className="w-full"
              data-testid="button-submit-redeem"
            >
              {redeemMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Redeeming...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Redeem Gift Card
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function GiftCardsPage() {
  return (
    <div className="container max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Gift Cards</h1>
          <p className="text-sm text-muted-foreground">
            Send tokens to friends and family
          </p>
        </div>
      </div>

      <Tabs defaultValue="send" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="send" data-testid="tab-send">
            <Send className="w-4 h-4 mr-2" />
            Send Gift Card
          </TabsTrigger>
          <TabsTrigger value="my-cards" data-testid="tab-my-cards">
            <Gift className="w-4 h-4 mr-2" />
            My Gift Cards
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="send">
          <SendGiftCardTab />
        </TabsContent>
        
        <TabsContent value="my-cards">
          <MyGiftCardsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
