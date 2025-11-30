import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Gift, Copy, CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { GiftDataForm } from "./GiftDataForm";
import { NETWORKS } from "../constants";
import { useSentGifts, useReceivedGifts, useClaimGift } from "../hooks";
import { useToast } from "@/hooks/use-toast";
import type { NetworkType } from "../types";

export function GiftDataList() {
  const [showGiftDialog, setShowGiftDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<"sent" | "received">("sent");
  const { toast } = useToast();
  
  const { data: sentGifts, isLoading: sentGiftsLoading } = useSentGifts();
  const { data: receivedGifts, isLoading: receivedGiftsLoading } = useReceivedGifts();
  const claimGiftMutation = useClaimGift();

  const getNetworkBadge = (networkId: NetworkType | string) => {
    const network = NETWORKS.find((n) => n.id === networkId);
    if (!network) return null;
    return (
      <Badge className={`${network.bgColor} ${network.textColor} border-0`}>
        {network.displayName}
      </Badge>
    );
  };

  const getGiftStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "accepted":
      case "claimed":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            Claimed
          </Badge>
        );
      case "expired":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Expired
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="outline">
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleCopyGiftCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied", description: "Gift code copied to clipboard" });
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Data Gifting
            </CardTitle>
            <CardDescription>Send and receive data gifts</CardDescription>
          </div>
          <GiftDataForm open={showGiftDialog} onOpenChange={setShowGiftDialog} />
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "sent" | "received")}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="sent" data-testid="tab-gift-sent">
              Sent Gifts
            </TabsTrigger>
            <TabsTrigger value="received" data-testid="tab-gift-received">
              Received Gifts
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sent">
            {sentGiftsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : sentGifts && sentGifts.length > 0 ? (
              <div className="space-y-4">
                {sentGifts.map((gift) => (
                  <div
                    key={gift.id}
                    className="p-4 rounded-md bg-muted/30 space-y-2"
                    data-testid={`gift-sent-${gift.id}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${NETWORKS.find(n => n.id === gift.network)?.bgColor || "bg-muted"}`}>
                          <Gift className={`h-4 w-4 ${NETWORKS.find(n => n.id === gift.network)?.textColor || "text-muted-foreground"}`} />
                        </div>
                        <div>
                          <div className="font-medium flex flex-wrap items-center gap-2">
                            To: {gift.recipientPhone}
                            {getNetworkBadge(gift.network as NetworkType)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {gift.createdAt && format(new Date(gift.createdAt), "MMM d, yyyy")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getGiftStatusBadge(gift.status)}
                        <div className="font-bold">₦{parseFloat(gift.amount || "0").toLocaleString()}</div>
                      </div>
                    </div>
                    {gift.giftCode && gift.status === "pending" && (
                      <div className="flex items-center gap-2 p-2 rounded bg-muted/50">
                        <code className="text-sm font-mono">{gift.giftCode}</code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyGiftCode(gift.giftCode!)}
                          data-testid={`button-copy-gift-code-${gift.id}`}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                    {gift.message && (
                      <p className="text-sm text-muted-foreground italic">"{gift.message}"</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Gift className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>No gifts sent yet.</p>
                <p className="text-sm">Send your first data gift!</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="received">
            {receivedGiftsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : receivedGifts && receivedGifts.length > 0 ? (
              <div className="space-y-4">
                {receivedGifts.map((gift) => (
                  <div
                    key={gift.id}
                    className="p-4 rounded-md bg-muted/30 space-y-2"
                    data-testid={`gift-received-${gift.id}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${NETWORKS.find(n => n.id === gift.network)?.bgColor || "bg-muted"}`}>
                          <Gift className={`h-4 w-4 ${NETWORKS.find(n => n.id === gift.network)?.textColor || "text-muted-foreground"}`} />
                        </div>
                        <div>
                          <div className="font-medium flex flex-wrap items-center gap-2">
                            From: {gift.senderPhone || "Anonymous"}
                            {getNetworkBadge(gift.network as NetworkType)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {gift.createdAt && format(new Date(gift.createdAt), "MMM d, yyyy")}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getGiftStatusBadge(gift.status)}
                        <div className="font-bold">₦{parseFloat(gift.amount || "0").toLocaleString()}</div>
                      </div>
                    </div>
                    {gift.message && (
                      <p className="text-sm text-muted-foreground italic">"{gift.message}"</p>
                    )}
                    {gift.status === "pending" && gift.giftCode && (
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => claimGiftMutation.mutate(gift.giftCode!)}
                        disabled={claimGiftMutation.isPending}
                        data-testid={`button-claim-gift-${gift.id}`}
                      >
                        {claimGiftMutation.isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        )}
                        Claim Gift
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Gift className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>No gifts received yet.</p>
                <p className="text-sm">When someone sends you data, it will appear here.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
