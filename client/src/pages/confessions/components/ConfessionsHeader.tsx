import { Button } from "@/components/ui/button";
import { Eye, Link2, Plus } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ConfessionsHeaderProps {
  onCreateClick: () => void;
}

export function ConfessionsHeader({ onCreateClick }: ConfessionsHeaderProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleNewConfession = () => {
    if (!user) {
      toast({ title: "Login Required", description: "Please login to post a confession", variant: "destructive" });
      return;
    }
    onCreateClick();
  };

  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Eye className="h-6 w-6 text-purple-500" />
          Confessions
        </h1>
        <p className="text-sm text-muted-foreground">Share anonymously with the community</p>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/secret-messages">
          <Button 
            variant="outline"
            className="border-purple-500/30 text-purple-400"
            data-testid="button-secret-messages"
          >
            <Link2 className="h-4 w-4 mr-1" />
            Secret Links
          </Button>
        </Link>
        <Button 
          onClick={handleNewConfession}
          className="bg-purple-600 hover:bg-purple-700"
          data-testid="button-new-confession"
        >
          <Plus className="h-4 w-4 mr-1" />
          Confess
        </Button>
      </div>
    </div>
  );
}
