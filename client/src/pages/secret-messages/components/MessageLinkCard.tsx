import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Copy, Check, Trash2, Clock, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { SecretMessageLink } from "@shared/schema";
import { getFullUrl, copyToClipboard } from "../utils";

interface MessageLinkCardProps {
  link: SecretMessageLink;
  onDelete: (id: string) => void;
  onToggle: (params: { id: string; isActive: boolean }) => void;
}

export function MessageLinkCard({ link, onDelete, onToggle }: MessageLinkCardProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  
  const fullUrl = getFullUrl(link.linkCode);

  const handleCopy = async () => {
    const success = await copyToClipboard(fullUrl);
    if (success) {
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast({
        title: "Error",
        description: "Failed to copy link",
        variant: "destructive",
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="bg-gradient-to-r from-purple-900/40 to-pink-900/30 border-purple-500/30 hover:border-purple-500/50 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <div className="w-4 h-4 rounded-full shadow-lg bg-purple-600" />
                <span className="font-medium text-sm truncate text-purple-100">
                  {link.prompt || "Send me an anonymous message"}
                </span>
                <Badge 
                  variant={link.isActive ? "default" : "secondary"}
                  className={link.isActive ? "bg-green-500/30 text-green-300 border-green-500/50" : "bg-zinc-500/30 text-zinc-300 border-zinc-500/30"}
                >
                  {link.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <code className="text-xs text-muted-foreground bg-zinc-800/50 px-2 py-1 rounded truncate flex-1">
                  {fullUrl}
                </code>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                Created {formatDistanceToNow(new Date(link.createdAt!), { addSuffix: true })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Button 
                size="icon" 
                variant="ghost"
                data-testid={`button-copy-link-${link.id}`}
                onClick={handleCopy}
                className="h-8 w-8"
              >
                {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button 
                size="icon" 
                variant="ghost"
                data-testid={`button-open-link-${link.id}`}
                onClick={() => window.open(fullUrl, '_blank')}
                className="h-8 w-8"
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800/50">
            <div className="flex items-center gap-2">
              <Switch
                id={`active-${link.id}`}
                data-testid={`switch-link-active-${link.id}`}
                checked={link.isActive || false}
                onCheckedChange={(checked) => onToggle({ id: link.id, isActive: checked })}
              />
              <Label htmlFor={`active-${link.id}`} className="text-sm text-muted-foreground">
                {link.isActive ? "Accepting messages" : "Not accepting messages"}
              </Label>
            </div>
            <Button
              size="sm"
              variant="ghost"
              data-testid={`button-delete-link-${link.id}`}
              onClick={() => onDelete(link.id)}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
