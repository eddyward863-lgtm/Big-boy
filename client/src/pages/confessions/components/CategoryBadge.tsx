import { Badge } from "@/components/ui/badge";
import { MessageSquare } from "lucide-react";
import { CATEGORIES, CATEGORY_COLORS } from "../constants";

interface CategoryBadgeProps {
  category: string;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const Icon = CATEGORIES.find(c => c.value === category)?.icon || MessageSquare;
  const colorClass = CATEGORY_COLORS[category] || CATEGORY_COLORS.general;
  
  return (
    <Badge variant="outline" className={`text-xs gap-1 ${colorClass}`}>
      <Icon className="h-3 w-3" />
      {category.charAt(0).toUpperCase() + category.slice(1)}
    </Badge>
  );
}
