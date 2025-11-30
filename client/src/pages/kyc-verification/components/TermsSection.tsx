import { FileText, ChevronRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface TermsSectionProps {
  termsAccepted: boolean;
  onTermsChange: (checked: boolean) => void;
  onContinue: () => void;
}

export function TermsSection({ termsAccepted, onTermsChange, onContinue }: TermsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <CardTitle>Terms & Conditions</CardTitle>
        </div>
        <CardDescription>
          Please read and accept the terms to proceed with verification
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border p-4 max-h-64 overflow-y-auto text-sm space-y-3">
          <h3 className="font-semibold">Identity Verification Terms</h3>
          <p>
            By proceeding with identity verification, you agree to the following terms:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Data Collection:</strong> We will collect your National Identification Number (NIN), 
              date of birth, phone number, and a selfie photograph for verification purposes.
            </li>
            <li>
              <strong>Data Usage:</strong> Your information will be used solely for identity verification 
              and fraud prevention on our platform.
            </li>
            <li>
              <strong>Data Security:</strong> All collected data is encrypted and stored securely. 
              Your selfie and NIN details will be deleted within 24 hours after verification.
            </li>
            <li>
              <strong>Third-Party Processing:</strong> We may use secure third-party services to 
              process and verify your identity documents.
            </li>
            <li>
              <strong>Verification Fee:</strong> A non-refundable fee of ₦500 is required to process 
              your verification. If verification fails due to system error, a full refund will be issued.
            </li>
            <li>
              <strong>Accuracy:</strong> You confirm that all information provided is accurate and 
              belongs to you. Providing false information may result in account suspension.
            </li>
            <li>
              <strong>Consent:</strong> You consent to the capture and processing of your biometric 
              data (facial features) for liveness detection and identity matching.
            </li>
          </ul>
          <p className="text-muted-foreground">
            By checking the box below, you acknowledge that you have read, understood, and agree 
            to these terms and conditions.
          </p>
        </div>

        <div className="flex items-start space-x-3 rounded-md border p-4">
          <Checkbox
            id="terms"
            checked={termsAccepted}
            onCheckedChange={(checked) => onTermsChange(checked === true)}
            data-testid="checkbox-terms"
          />
          <div className="space-y-1 leading-none">
            <Label htmlFor="terms" className="cursor-pointer">
              I have read and agree to the Terms & Conditions
            </Label>
            <p className="text-xs text-muted-foreground">
              You must accept the terms to proceed with verification
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={onContinue}
          disabled={!termsAccepted}
          data-testid="button-terms-continue"
        >
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
