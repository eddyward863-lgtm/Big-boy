import { ExternalLink } from "lucide-react";

export function StoreFooter() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 border-t bg-background py-3 px-4">
      <div className="max-w-5xl mx-auto flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span>Powered by</span>
        <a 
          href="/" 
          className="font-medium text-foreground inline-flex items-center gap-1"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="link-powered-by"
        >
          EKSU Marketplace
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </footer>
  );
}
