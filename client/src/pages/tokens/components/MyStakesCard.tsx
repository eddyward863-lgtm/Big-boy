import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useMyStakes, useUnstakeTokens, TokenStake, useStakingOptions } from "../hooks/useTokens";
import { Lock, Unlock, Clock, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { format, differenceInDays, differenceInHours } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function MyStakesCard() {
  const { toast } = useToast();
  const { data: stakes, isLoading, error } = useMyStakes();
  const { data: stakingOptions } = useStakingOptions();
  const unstakeMutation = useUnstakeTokens();

  const handleUnstake = async (stakeId: string) => {
    try {
      const result = await unstakeMutation.mutateAsync(stakeId);
      toast({
        title: result.penalty > 0 ? "Early Unstake Complete" : "Stake Completed",
        description: result.message,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Unstake Failed",
        description: error.message || "Failed to unstake tokens",
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-32 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            My Stakes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Failed to load stakes
          </p>
        </CardContent>
      </Card>
    );
  }

  const activeStakes = (stakes || []).filter(s => s.status === 'active');
  const completedStakes = (stakes || []).filter(s => s.status !== 'active');

  const getStakeProgress = (stake: TokenStake) => {
    const start = new Date(stake.startedAt).getTime();
    const end = new Date(stake.endsAt).getTime();
    const now = Date.now();
    const total = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  const getTimeRemaining = (stake: TokenStake) => {
    const now = new Date();
    const end = new Date(stake.endsAt);
    
    if (now >= end) return "Ready to claim";
    
    const daysRemaining = differenceInDays(end, now);
    if (daysRemaining > 0) return `${daysRemaining} days left`;
    
    const hoursRemaining = differenceInHours(end, now);
    return `${hoursRemaining} hours left`;
  };

  const isReadyToClaim = (stake: TokenStake) => {
    return new Date() >= new Date(stake.endsAt);
  };

  return (
    <Card data-testid="my-stakes-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-purple-500" />
          My Stakes
        </CardTitle>
        <CardDescription>
          Manage your active and completed stakes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {activeStakes.length === 0 && completedStakes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Lock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No stakes yet</p>
            <p className="text-sm">Stake your tokens to earn rewards</p>
          </div>
        ) : (
          <>
            {activeStakes.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">Active Stakes</h4>
                {activeStakes.map((stake) => (
                  <div
                    key={stake.id}
                    className="p-4 rounded-lg border bg-card"
                    data-testid={`stake-${stake.id}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                      <div>
                        <p className="font-medium">{stake.amount.toLocaleString()} tokens</p>
                        <p className="text-sm text-muted-foreground">
                          {stake.durationDays} days at {stake.apy}% APY
                        </p>
                      </div>
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {getTimeRemaining(stake)}
                      </Badge>
                    </div>
                    
                    <Progress value={getStakeProgress(stake)} className="mb-3" />
                    
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Expected reward: </span>
                        <span className="font-medium text-green-600 dark:text-green-400">
                          +{stake.expectedReward.toLocaleString()} tokens
                        </span>
                      </div>
                      
                      {isReadyToClaim(stake) ? (
                        <Button 
                          size="sm" 
                          onClick={() => handleUnstake(stake.id)}
                          disabled={unstakeMutation.isPending}
                          data-testid={`button-claim-${stake.id}`}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Claim Rewards
                        </Button>
                      ) : (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              size="sm" 
                              variant="outline"
                              data-testid={`button-early-unstake-${stake.id}`}
                            >
                              <Unlock className="mr-2 h-4 w-4" />
                              Early Unstake
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                Early Unstake Warning
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Unstaking early will forfeit your rewards and incur a{' '}
                                <strong>{stakingOptions?.earlyUnstakePenalty || 20}% penalty</strong> on your principal.
                                <br /><br />
                                You will receive approximately{' '}
                                <strong>
                                  {Math.floor(stake.amount * (1 - (stakingOptions?.earlyUnstakePenalty || 20) / 100)).toLocaleString()} tokens
                                </strong>{' '}
                                instead of {(stake.amount + stake.expectedReward).toLocaleString()} tokens.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleUnstake(stake.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Unstake Anyway
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {completedStakes.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-muted-foreground">History</h4>
                {completedStakes.slice(0, 5).map((stake) => (
                  <div
                    key={stake.id}
                    className="p-3 rounded-lg border bg-muted/30 flex flex-wrap items-center justify-between gap-2"
                    data-testid={`stake-history-${stake.id}`}
                  >
                    <div className="flex items-center gap-3">
                      {stake.status === 'completed' ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{stake.amount.toLocaleString()} tokens</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(stake.completedAt || stake.startedAt), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    <Badge variant={stake.status === 'completed' ? 'default' : 'destructive'}>
                      {stake.status === 'completed' ? (
                        <>+{stake.actualReward?.toLocaleString() || 0} reward</>
                      ) : (
                        'Cancelled'
                      )}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
