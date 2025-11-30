import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface CommunityHeaderProps {
  onCreateClick: () => void;
}

export function CommunityHeader({ onCreateClick }: CommunityHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Communities</h1>
        <p className="text-sm text-muted-foreground">Join groups and connect with others</p>
      </div>
      <Button onClick={onCreateClick} data-testid="button-create-community">
        <Plus className="h-4 w-4 mr-2" />
        Create
      </Button>
    </div>
  );
}
