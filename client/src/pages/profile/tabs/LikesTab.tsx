import { Heart } from "lucide-react";
import { Card } from "@/components/ui/card";

export function LikesTab() {
  return (
    <Card className="p-8 text-center">
      <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <p className="text-muted-foreground">Posts you've liked will appear here</p>
    </Card>
  );
}
