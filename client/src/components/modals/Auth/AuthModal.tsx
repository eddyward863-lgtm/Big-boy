import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingBag } from "lucide-react";
import { LoginForm } from "./LoginForm";
import { RegisterForm } from "./RegisterForm";
import { OtpVerification } from "./OtpVerification";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import type { AuthModalProps } from "./types";

export function AuthModal({ 
  open, 
  onOpenChange, 
  defaultTab = "signin", 
  defaultRole = "buyer", 
  defaultReferralCode = "" 
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (open) {
      setActiveTab(defaultTab);
      setShowForgotPassword(false);
      setShowVerification(false);
      setRegisteredEmail("");
    }
  }, [open, defaultTab]);

  const handleLoginSuccess = () => {
    onOpenChange(false);
  };

  const handleForgotPasswordClick = () => {
    setShowForgotPassword(true);
  };

  const handleForgotPasswordBack = () => {
    setShowForgotPassword(false);
  };

  const handleRegisterSuccess = (email: string) => {
    setRegisteredEmail(email);
    setShowVerification(true);
  };

  const handleVerificationSuccess = () => {
    setShowVerification(false);
    onOpenChange(false);
  };

  const handleVerificationSkip = () => {
    setShowVerification(false);
    onOpenChange(false);
    setLocation("/");
  };

  if (showForgotPassword) {
    return (
      <ForgotPasswordForm
        open={open}
        onOpenChange={onOpenChange}
        onBack={handleForgotPasswordBack}
      />
    );
  }

  if (showVerification) {
    return (
      <OtpVerification
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setShowVerification(false);
          }
          onOpenChange(isOpen);
        }}
        email={registeredEmail}
        onSuccess={handleVerificationSuccess}
        onSkip={handleVerificationSkip}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] max-h-[90vh] overflow-y-auto p-0 gap-0" data-testid="dialog-auth">
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-4 border-b sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-primary p-2">
              <ShoppingBag className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <DialogTitle className="text-lg">EKSU Marketplace</DialogTitle>
              <DialogDescription className="text-xs">
                Join students trading safely on campus
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="p-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="signin" data-testid="tab-signin">
                Sign In
              </TabsTrigger>
              <TabsTrigger value="signup" data-testid="tab-signup">
                Sign Up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-0">
              <LoginForm
                onForgotPasswordClick={handleForgotPasswordClick}
                onSuccess={handleLoginSuccess}
              />
            </TabsContent>

            <TabsContent value="signup" className="mt-0">
              <RegisterForm
                defaultRole={defaultRole}
                defaultReferralCode={defaultReferralCode}
                open={open}
                onSuccess={handleRegisterSuccess}
              />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
