import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Plus } from "lucide-react";

interface EmptyStateProps {
  onCreateClick: () => void;
}

export function EmptyState({ onCreateClick }: EmptyStateProps) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800/50">
      <CardContent className="p-8 text-center">
        <Eye className="h-12 w-12 mx-auto text-purple-500/50 mb-3" />
        <h3 className="font-semibold text-foreground mb-1">No confessions yet</h3>
        <p className="text-sm text-muted-foreground mb-4">Be the first to share something!</p>
        <Button 
          onClick={onCreateClick}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Plus className="h-4 w-4 mr-1" />
          Make a Confession
        </Button>
      </CardContent>
    </Card>
  );
}
