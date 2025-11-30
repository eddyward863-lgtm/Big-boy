import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gift, Share2, Users, DollarSign } from "lucide-react";

export function HowItWorks() {
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5" />
          How It Works
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="rounded-full bg-primary/10 p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <Share2 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1">1. Share</h3>
            <p className="text-sm text-muted-foreground">Share your referral code or link with friends</p>
          </div>
          <div className="text-center">
            <div className="rounded-full bg-primary/10 p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold mb-1">2. Friends Join</h3>
            <p className="text-sm text-muted-foreground">Friends sign up using your code and fund their wallet</p>
          </div>
          <div className="text-center">
            <div className="rounded-full bg-green-500/10 p-4 w-16 h-16 mx-auto mb-3 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <h3 className="font-semibold mb-1">3. Earn Rewards</h3>
            <p className="text-sm text-muted-foreground">Get bonus for each successful referral (up to 3x at Diamond tier)</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
