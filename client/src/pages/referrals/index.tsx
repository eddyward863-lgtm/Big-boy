import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { useReferrals } from "./hooks";
import {
  ReferralStats,
  ReferralCodeCard,
  HowItWorks,
  ReferralsList,
  TierProgress,
  TierBenefits,
} from "./components";

function LoadingSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <div className="grid gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

function AuthRequired() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground mb-4">Please log in to view your referrals.</p>
            <Button asChild data-testid="button-login-referrals">
              <a href="/api/login">Log In</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Failed to Load Referrals</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error ? error.message : "An unexpected error occurred"}
            </p>
            <Button onClick={onRetry} data-testid="button-retry-referrals">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ReferralsPage() {
  const {
    user,
    authLoading,
    referrals,
    isLoading,
    isError,
    error,
    refetch,
    referralCode,
    referralLink,
    copied,
    copiedCode,
    copyToClipboard,
    shareLink,
    pendingReferrals,
    completedReferrals,
    referralsWithPurchases,
    stats,
    currentTier,
    nextTier,
    progressToNextTier,
    referralsNeededForNextTier,
  } = useReferrals();

  if (authLoading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return <AuthRequired />;
  }

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError) {
    return <ErrorState error={error as Error | null} onRetry={refetch} />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">Referral Program</h1>
        <p className="text-muted-foreground">Invite friends and earn rewards for every successful referral</p>
      </div>

      <TierProgress
        currentTier={currentTier}
        nextTier={nextTier}
        progressToNextTier={progressToNextTier}
        totalReferrals={stats.totalReferrals}
        referralsNeededForNextTier={referralsNeededForNextTier}
      />

      <ReferralStats stats={stats} />

      <ReferralCodeCard
        referralCode={referralCode}
        referralLink={referralLink}
        copied={copied}
        copiedCode={copiedCode}
        onCopyCode={() => copyToClipboard(referralCode, "code")}
        onCopyLink={() => copyToClipboard(referralLink, "link")}
        onShare={shareLink}
      />

      <HowItWorks />

      <ReferralsList
        referrals={referrals}
        pendingReferrals={pendingReferrals}
        completedReferrals={completedReferrals}
        referralsWithPurchases={referralsWithPurchases}
      />

      <TierBenefits currentTier={currentTier} />
    </div>
  );
}
