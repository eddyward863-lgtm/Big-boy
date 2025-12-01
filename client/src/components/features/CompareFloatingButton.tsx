import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Scale } from "lucide-react";
import { useComparison } from "@/contexts/ComparisonContext";

export function CompareFloatingButton() {
  const { comparisonItems } = useComparison();

  if (comparisonItems.length === 0) {
    return null;
  }

  return (
    <Link href="/compare">
      <Button
        size="lg"
        className="fixed bottom-20 right-4 z-50 shadow-lg lg:bottom-6"
        data-testid="button-compare-floating"
      >
        <Scale className="h-5 w-5 mr-2" />
        Compare
        <Badge variant="secondary" className="ml-2" data-testid="badge-compare-count">
          {comparisonItems.length}
        </Badge>
      </Button>
    </Link>
  );
}
