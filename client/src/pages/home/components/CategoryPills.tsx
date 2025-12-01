import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import type { Category } from "@shared/schema";

interface CategoryPillsProps {
  categories: Category[] | undefined;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

export function CategoryPills({ 
  categories, 
  selectedCategory, 
  setSelectedCategory 
}: CategoryPillsProps) {
  if (!categories || categories.length === 0) return null;

  const allCategories = [
    { id: "all", name: "All" },
    ...categories
  ];

  return (
    <div className="mb-4" data-testid="category-pills-container">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex gap-2 pb-2">
          {allCategories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <Badge
                key={category.id}
                variant={isSelected ? "default" : "secondary"}
                className={`cursor-pointer px-3 py-1.5 text-sm shrink-0 ${
                  isSelected 
                    ? "ring-2 ring-primary/50" 
                    : ""
                }`}
                onClick={() => setSelectedCategory(category.id)}
                data-testid={`pill-category-${category.id}`}
              >
                {category.id === "all" && (
                  <Sparkles className="h-3 w-3 mr-1" />
                )}
                {category.name}
              </Badge>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
