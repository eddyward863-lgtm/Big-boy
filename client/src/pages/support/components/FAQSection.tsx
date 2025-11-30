import { Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { faqData } from "../constants";

interface FAQSectionProps {
  onOpenVerificationModal: () => void;
}

export function FAQSection({ onOpenVerificationModal }: FAQSectionProps) {
  return (
    <div className="space-y-6">
      {faqData.map((section, sectionIndex) => {
        const Icon = section.icon;
        return (
          <Card key={sectionIndex} data-testid={`card-faq-section-${sectionIndex}`}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Icon className="h-5 w-5 text-primary" />
                {section.category}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Accordion type="single" collapsible className="w-full">
                {section.questions.map((item, index) => (
                  <AccordionItem
                    key={index}
                    value={`${sectionIndex}-${index}`}
                    data-testid={`accordion-item-${sectionIndex}-${index}`}
                  >
                    <AccordionTrigger className="text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {item.hasButton ? (
                        <div className="space-y-4">
                          <p>
                            Account verification helps build trust with other users on the marketplace. You can verify your account by providing:
                          </p>
                          <ul className="list-disc list-inside space-y-1 ml-2">
                            <li><strong>Phone Number</strong> - Verify your phone number for secure communication</li>
                            <li><strong>Campus Location</strong> - Confirm your campus area/hostel for local transactions</li>
                            <li><strong>NIN (Optional)</strong> - Add your National Identification Number for enhanced verification</li>
                          </ul>
                          <p>
                            Verified accounts get trust badges displayed on their profile, making it easier to build credibility with buyers and sellers.
                          </p>
                          <Button
                            onClick={onOpenVerificationModal}
                            className="mt-2"
                            data-testid="button-faq-verify-account"
                          >
                            <Shield className="mr-2 h-4 w-4" />
                            Verify Your Account Now
                          </Button>
                        </div>
                      ) : (
                        item.answer
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
