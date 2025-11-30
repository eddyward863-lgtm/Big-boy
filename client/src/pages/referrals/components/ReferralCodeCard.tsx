import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link2, Copy, Share2, CheckCircle } from "lucide-react";

interface ReferralCodeCardProps {
  referralCode: string;
  referralLink: string;
  copied: boolean;
  copiedCode: boolean;
  onCopyCode: () => void;
  onCopyLink: () => void;
  onShare: () => void;
}

export function ReferralCodeCard({
  referralCode,
  referralLink,
  copied,
  copiedCode,
  onCopyCode,
  onCopyLink,
  onShare,
}: ReferralCodeCardProps) {
  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5" />
          Your Referral Code & Link
        </CardTitle>
        <CardDescription>Share your code or link with friends to earn rewards</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <label className="text-sm font-medium">Referral Code</label>
          <div className="flex gap-2">
            <Input
              value={referralCode}
              readOnly
              className="font-mono text-lg font-bold tracking-wider text-center"
              data-testid="input-referral-code"
            />
            <Button
              variant="outline"
              onClick={onCopyCode}
              data-testid="button-copy-code"
            >
              {copiedCode ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">Referral Link</label>
          <div className="flex gap-2">
            <Input
              value={referralLink}
              readOnly
              className="font-mono text-sm"
              data-testid="input-referral-link"
            />
            <Button
              variant="outline"
              onClick={onCopyLink}
              data-testid="button-copy-link"
            >
              {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <Button onClick={onShare} className="w-full" data-testid="button-share-link">
          <Share2 className="h-4 w-4 mr-2" />
          Share Invitation Link
        </Button>
      </CardContent>
    </Card>
  );
}
