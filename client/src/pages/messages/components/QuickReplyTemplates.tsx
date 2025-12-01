import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap } from "lucide-react";

interface QuickReplyTemplatesProps {
  onSelectTemplate: (template: string) => void;
  disabled?: boolean;
}

const QUICK_REPLY_CATEGORIES = [
  {
    id: "greetings",
    label: "Greetings",
    templates: [
      "Hello! How can I help you?",
      "Hi there! Thanks for reaching out.",
      "Good day! How may I assist you?",
      "Hey! Nice to hear from you.",
    ],
  },
  {
    id: "buying",
    label: "Buying",
    templates: [
      "Is this item still available?",
      "What's the best price you can offer?",
      "Can you share more photos?",
      "Where can we meet for pickup?",
      "Is there any discount for bulk orders?",
      "Do you offer delivery?",
    ],
  },
  {
    id: "selling",
    label: "Selling",
    templates: [
      "Yes, the item is still available!",
      "The price is fixed, sorry.",
      "I can offer a small discount for you.",
      "Here are more photos of the item.",
      "I can deliver for an extra fee.",
      "Let me check and get back to you.",
    ],
  },
  {
    id: "scheduling",
    label: "Meet Up",
    templates: [
      "When would you like to meet?",
      "I'm available tomorrow afternoon.",
      "Can we meet on campus?",
      "Let's meet at the gate.",
      "What time works best for you?",
      "I'll send you my location.",
    ],
  },
  {
    id: "closing",
    label: "Closing",
    templates: [
      "Thank you for your purchase!",
      "It was nice doing business with you.",
      "Let me know if you need anything else.",
      "Have a great day!",
      "Looking forward to hearing from you.",
      "Feel free to reach out anytime.",
    ],
  },
];

export function QuickReplyTemplates({ onSelectTemplate, disabled }: QuickReplyTemplatesProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectTemplate = useCallback((template: string) => {
    onSelectTemplate(template);
    setIsOpen(false);
  }, [onSelectTemplate]);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="shrink-0"
          data-testid="button-quick-reply"
        >
          <Zap className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-80 p-0" 
        align="start"
        data-testid="popover-quick-replies"
      >
        <Tabs defaultValue="greetings" className="w-full">
          <TabsList className="w-full h-auto flex-wrap justify-start gap-1 p-1 bg-muted/50">
            {QUICK_REPLY_CATEGORIES.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="text-xs px-2 py-1"
                data-testid={`tab-quick-reply-${category.id}`}
              >
                {category.label}
              </TabsTrigger>
            ))}
          </TabsList>
          
          {QUICK_REPLY_CATEGORIES.map((category) => (
            <TabsContent key={category.id} value={category.id} className="mt-0">
              <ScrollArea className="h-48">
                <div className="p-2 space-y-1">
                  {category.templates.map((template, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      className="w-full justify-start text-left h-auto py-2 px-3 text-sm font-normal whitespace-normal"
                      onClick={() => handleSelectTemplate(template)}
                      data-testid={`button-template-${category.id}-${index}`}
                    >
                      {template}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          ))}
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
