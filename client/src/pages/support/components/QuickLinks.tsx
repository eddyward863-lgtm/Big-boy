import { ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { quickLinks } from "../constants";
import type { QuickLink } from "../types";

interface QuickLinksProps {
  onQuickLinkClick: (link: QuickLink) => void;
}

export function QuickLinks({ onQuickLinkClick }: QuickLinksProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {quickLinks.map((link, index) => {
        const Icon = link.icon;
        return (
          <Card
            key={index}
            className="hover-elevate cursor-pointer"
            onClick={() => onQuickLinkClick(link)}
            data-testid={`card-quick-link-${index}`}
          >
            <CardContent className="flex items-center gap-3 p-4">
              <div className="p-2 rounded-md bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{link.title}</p>
                <p className="text-xs text-muted-foreground truncate">{link.description}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
