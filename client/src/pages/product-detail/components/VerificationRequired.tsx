import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle } from "lucide-react";

export function VerificationRequired() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900">
            <Shield className="h-8 w-8 text-yellow-600" />
          </div>
          <CardTitle>Verification Required</CardTitle>
          <CardDescription>
            You need to verify your identity before you can list products for sale
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Why verification?</AlertTitle>
            <AlertDescription>
              We verify all sellers to prevent scams and build trust in our marketplace. 
              Verification is quick, easy, and only costs N200.
            </AlertDescription>
          </Alert>
          
          <div className="space-y-2">
            <h4 className="font-medium">Benefits of verification:</h4>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>Green verified badge on your profile</li>
              <li>Ability to list and sell products</li>
              <li>Higher trust from buyers</li>
              <li>Access to all seller features</li>
            </ul>
          </div>
          
          <div className="flex flex-col gap-2 pt-4">
            <Link href="/kyc">
              <Button className="w-full" data-testid="button-verify-now">
                <Shield className="mr-2 h-4 w-4" />
                Verify Now - N200
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full">
                Go Back to Marketplace
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
