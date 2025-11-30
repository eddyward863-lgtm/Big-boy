import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatePresence } from "framer-motion";
import { Link2, Plus } from "lucide-react";
import { MessageLinkCard } from "./MessageLinkCard";
import type { SecretMessageLink } from "@shared/schema";

interface LinksListProps {
  links: SecretMessageLink[] | undefined;
  isLoading: boolean;
  onDelete: (id: string) => void;
  onToggle: (params: { id: string; isActive: boolean }) => void;
  onCreateNew: () => void;
}

export function LinksList({ 
  links, 
  isLoading, 
  onDelete, 
  onToggle,
  onCreateNew 
}: LinksListProps) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Link2 className="h-5 w-5 text-purple-400" />
        <h2 className="text-lg font-semibold">My Links</h2>
        {links && links.length > 0 && (
          <Badge variant="secondary" className="bg-purple-500/20 text-purple-400">
            {links.length}
          </Badge>
        )}
      </div>
      
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : links && links.length > 0 ? (
        <div className="space-y-3">
          <AnimatePresence>
            {links.map((link) => (
              <MessageLinkCard 
                key={link.id} 
                link={link} 
                onDelete={onDelete}
                onToggle={onToggle}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800/50">
          <CardContent className="p-8 text-center">
            <Link2 className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">No links created yet</p>
            <p className="text-sm text-muted-foreground/70 mb-4">Create your first link to start receiving anonymous messages</p>
            <Button 
              onClick={onCreateNew}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Link
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
