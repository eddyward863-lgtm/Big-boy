import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CATEGORIES } from "../constants";
import type { CategoryValue } from "../types";

interface CategoryTabsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function CategoryTabs({ selectedCategory, onCategoryChange }: CategoryTabsProps) {
  return (
    <Tabs value={selectedCategory} onValueChange={onCategoryChange} className="mb-4">
      <TabsList className="w-full justify-start overflow-x-auto flex-nowrap bg-transparent gap-1 p-0">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <TabsTrigger
              key={cat.value}
              value={cat.value}
              className="flex-shrink-0 gap-1.5 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400"
              data-testid={`tab-${cat.value}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {cat.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
