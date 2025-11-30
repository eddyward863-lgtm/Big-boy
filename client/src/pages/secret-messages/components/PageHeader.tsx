import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Sparkles, RefreshCw, Plus } from "lucide-react";
import { Link } from "wouter";

interface PageHeaderProps {
  onRefresh: () => void;
  onCreateNew: () => void;
}

export function PageHeader({ onRefresh, onCreateNew }: PageHeaderProps) {
  return (
    <>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/confessions">
          <Button variant="ghost" size="icon" data-testid="button-back-confessions">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-400" />
            Secret Messages
          </h1>
          <p className="text-sm text-muted-foreground">Create links to receive anonymous messages</p>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onRefresh}
          data-testid="button-refresh-messages"
          className="text-purple-400 hover:text-purple-300"
        >
          <RefreshCw className="h-5 w-5" />
        </Button>
      </div>

      <Card className="bg-gradient-to-r from-purple-900/40 via-purple-800/30 to-pink-900/30 border-purple-500/40 shadow-lg mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h3 className="font-semibold text-purple-100 text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-300" />
                Create a new link
              </h3>
              <p className="text-sm text-purple-300/80 mt-1">Share with anyone and receive anonymous messages</p>
            </div>
            <Button 
              data-testid="button-create-new-link"
              onClick={onCreateNew}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white whitespace-nowrap"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Link
            </Button>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
