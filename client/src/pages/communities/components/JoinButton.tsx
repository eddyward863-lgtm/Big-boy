import { Button } from "@/components/ui/button";
import { useJoinCommunity, useLeaveCommunity } from "../hooks";
import type { CommunityWithOwner } from "../types";

interface JoinButtonProps {
  community: CommunityWithOwner;
  slug: string;
}

export function JoinButton({ community, slug }: JoinButtonProps) {
  const joinMutation = useJoinCommunity(community?.id, slug);
  const leaveMutation = useLeaveCommunity(community?.id, slug);
  
  const isMember = !!community.membership;
  const isOwner = community.membership?.role === 'owner';

  if (isMember) {
    return (
      <Button 
        variant="outline" 
        onClick={() => leaveMutation.mutate()}
        disabled={leaveMutation.isPending || isOwner}
        data-testid="button-leave-community"
      >
        {isOwner ? 'Owner' : leaveMutation.isPending ? 'Leaving...' : 'Leave'}
      </Button>
    );
  }

  return (
    <Button 
      onClick={() => joinMutation.mutate()}
      disabled={joinMutation.isPending}
      data-testid="button-join-community"
    >
      {joinMutation.isPending ? 'Joining...' : 'Join Community'}
    </Button>
  );
}
