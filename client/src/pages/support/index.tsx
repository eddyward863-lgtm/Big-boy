import { useState, useRef, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { HelpCircle, MessageCircle, Ticket, LifeBuoy } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { QuickLinks, FAQSection, TicketForm, TicketList, VerificationModal } from "./components";
import { useTickets } from "./hooks";
import type { QuickLink } from "./types";

export default function SupportPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [activeTab, setActiveTab] = useState("faq");
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState("");
  const contactFormRef = useRef<HTMLDivElement>(null);

  const { tickets } = useTickets();

  useEffect(() => {
    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    const category = params.get("category");
    
    if (tab === "contact") {
      setActiveTab("contact");
      if (category) {
        setDefaultCategory(category);
      }
    }
  }, [search]);

  const handleQuickLinkClick = (link: QuickLink) => {
    if (link.action === "navigate" && link.href) {
      setLocation(link.href);
    } else if (link.action === "tab" && link.tab) {
      setActiveTab(link.tab);
      if (link.category) {
        setDefaultCategory(link.category);
      }
      setTimeout(() => {
        contactFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else if (link.action === "modal" && link.modal === "verification") {
      if (!user) {
        toast({
          title: "Login Required",
          description: "Please log in to verify your account.",
          variant: "destructive",
        });
        return;
      }
      setVerificationModalOpen(true);
    }
  };

  const handleOpenVerificationModal = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to verify your account.",
        variant: "destructive",
      });
      return;
    }
    setVerificationModalOpen(true);
  };

  const handleTicketSuccess = () => {
    setActiveTab("tickets");
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <LifeBuoy className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Help Center</h1>
        </div>
        <p className="text-muted-foreground">
          Find answers to common questions or contact our support team for assistance.
        </p>
      </div>

      <QuickLinks onQuickLinkClick={handleQuickLinkClick} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="faq" className="flex items-center gap-2" data-testid="tab-faq">
            <HelpCircle className="h-4 w-4" />
            FAQ
          </TabsTrigger>
          <TabsTrigger value="contact" className="flex items-center gap-2" data-testid="tab-contact">
            <MessageCircle className="h-4 w-4" />
            Contact Us
          </TabsTrigger>
          <TabsTrigger value="tickets" className="flex items-center gap-2" data-testid="tab-tickets">
            <Ticket className="h-4 w-4" />
            My Tickets
            {tickets.length > 0 && (
              <Badge variant="secondary" className="ml-1">{tickets.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="faq">
          <FAQSection onOpenVerificationModal={handleOpenVerificationModal} />
        </TabsContent>

        <TabsContent value="contact">
          <div ref={contactFormRef}>
            <TicketForm 
              onSuccess={handleTicketSuccess} 
              defaultCategory={defaultCategory}
            />
          </div>
        </TabsContent>

        <TabsContent value="tickets">
          <TicketList onCreateTicket={() => setActiveTab("contact")} />
        </TabsContent>
      </Tabs>

      <VerificationModal
        open={verificationModalOpen}
        onOpenChange={setVerificationModalOpen}
        user={user ? {
          phoneNumber: user.phoneNumber,
          location: user.location,
          isVerified: user.isVerified ?? false,
        } : null}
      />
    </div>
  );
}
