import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { hasSafetyBeenAcknowledged } from "@/components/modals/SafetyShieldModal";

interface UseSellerContactProps {
  productId: string;
  sellerId?: string;
  isAuthenticated: boolean;
}

export function useSellerContact({ productId, sellerId, isAuthenticated }: UseSellerContactProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const [showCopied, setShowCopied] = useState(false);
  const [showShareToPlugDialog, setShowShareToPlugDialog] = useState(false);

  useEffect(() => {
    setShowSafetyModal(false);
    setShowShareToPlugDialog(false);
  }, [productId]);

  const startChat = () => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    
    if (sellerId && !hasSafetyBeenAcknowledged(sellerId)) {
      setShowSafetyModal(true);
      return;
    }
    
    setLocation(`/messages?user=${sellerId}`);
  };

  const handleSafetyAcknowledge = () => {
    setLocation(`/messages?user=${sellerId}`);
  };

  const handleShare = async () => {
    const domain = window.location.origin;
    const shareUrl = `${domain}/products/${productId}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShowCopied(true);
      toast({
        title: "Link Copied",
        description: "Product link has been copied to your clipboard",
      });
      setTimeout(() => setShowCopied(false), 2000);
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  const handleShareToPlug = () => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    setShowShareToPlugDialog(true);
  };

  return {
    showSafetyModal,
    setShowSafetyModal,
    showCopied,
    showShareToPlugDialog,
    setShowShareToPlugDialog,
    startChat,
    handleSafetyAcknowledge,
    handleShare,
    handleShareToPlug,
  };
}
