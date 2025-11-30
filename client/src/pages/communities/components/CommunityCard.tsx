import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Users, MessageCircle, Globe } from "lucide-react";
import { 
  COMMUNITY_CATEGORIES, 
  CATEGORY_COLORS, 
  TYPE_CONFIG,
  type CommunityWithOwner 
} from "../types";

function CategoryBadge({ category }: { category: string }) {
  const cat = COMMUNITY_CATEGORIES.find(c => c.value === category);
  const Icon = cat?.icon || Globe;
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.general;
  
  return (
    <Badge variant="outline" className={`text-xs gap-1 ${colorClass}`}>
      <Icon className="h-3 w-3" />
      {cat?.label || category}
    </Badge>
  );
}

interface CommunityCardProps {
  community: CommunityWithOwner;
  onClick: () => void;
}

export function CommunityCard({ community, onClick }: CommunityCardProps) {
  const typeConfig = TYPE_CONFIG[community.type as keyof typeof TYPE_CONFIG] || TYPE_CONFIG.public;
  const TypeIcon = typeConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className="overflow-visible hover-elevate cursor-pointer"
        onClick={onClick}
        data-testid={`card-community-${community.id}`}
      >
        <div className="relative h-24 bg-gradient-to-br from-primary/20 to-primary/5">
          {community.coverUrl && (
            <img 
              src={community.coverUrl} 
              alt="" 
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute -bottom-6 left-4">
            <Avatar className="h-14 w-14 border-4 border-background">
              <AvatarImage src={community.iconUrl || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary text-lg font-bold">
                {community.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
        <CardContent className="pt-8 pb-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-foreground truncate">{community.name}</h3>
                <TypeIcon className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">c/{community.slug}</p>
            </div>
            {community.category && <CategoryBadge category={community.category} />}
          </div>
          
          {community.description && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {community.description}
            </p>
          )}
          
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {community.membersCount || 0} members
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {community.postsCount || 0} posts
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export { CategoryBadge };
