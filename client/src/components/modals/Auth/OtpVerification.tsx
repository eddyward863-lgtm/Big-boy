import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Mail, Loader2, CheckCircle2, RefreshCw } from "lucide-react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

interface OtpVerificationProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onSuccess: () => void;
  onSkip: () => void;
}

export function OtpVerification({ 
  open, 
  onOpenChange, 
  email, 
  onSuccess, 
  onSkip 
}: OtpVerificationProps) {
  const [verificationCode, setVerificationCode] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const verifyCodeMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("POST", "/api/auth/verify-email-code", { code });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Email verified!",
        description: "Your account is now fully set up.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      onSuccess();
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message || "Invalid or expired code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resendVerificationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/auth/send-verification-email", {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Code resent!",
        description: "Check your email for the new verification code.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to resend",
        description: error.message || "Unable to resend code. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setVerificationCode("");
      setLocation("/");
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[400px] max-h-[90vh] overflow-y-auto" data-testid="dialog-verification">
        <DialogHeader className="text-center">
          <div className="mx-auto rounded-full bg-primary/10 p-3 mb-2">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-xl">Verify Your Email</DialogTitle>
          <DialogDescription className="text-sm">
            We sent a 6-digit code to <span className="font-medium">{email}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div className="flex justify-center">
            <InputOTP
              maxLength={6}
              value={verificationCode}
              onChange={setVerificationCode}
              data-testid="input-verification-code"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button
            type="button"
            className="w-full"
            disabled={verificationCode.length !== 6 || verifyCodeMutation.isPending}
            onClick={() => verifyCodeMutation.mutate(verificationCode)}
            data-testid="button-verify-code"
          >
            {verifyCodeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Verify Email
              </>
            )}
          </Button>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Didn't receive the code?</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={resendVerificationMutation.isPending}
              onClick={() => resendVerificationMutation.mutate()}
              data-testid="button-resend-verification"
            >
              {resendVerificationMutation.isPending ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Resend
                </>
              )}
            </Button>
          </div>

          <div className="text-center pt-2 border-t">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onSkip}
              data-testid="button-skip-verification"
            >
              Skip for now
            </Button>
            <p className="text-xs text-muted-foreground mt-1">
              You can verify later from your profile settings
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
