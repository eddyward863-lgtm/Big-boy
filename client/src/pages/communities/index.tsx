import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AnimatePresence } from "framer-motion";
import { Users, Plus, Search, TrendingUp } from "lucide-react";
import type { CommunityWithOwner } from "./types";
import { 
  CommunityCard,
  CommunityDetailView,
  CreateCommunityDialog,
} from "./components";

export default function CommunitiesPage() {
  const [activeTab, setActiveTab] = useState("discover");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [showCreateCommunity, setShowCreateCommunity] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: allCommunities = [], isLoading: allLoading } = useQuery<CommunityWithOwner[]>({
    queryKey: ['/api/communities'],
  });

  const { data: joinedCommunities = [], isLoading: joinedLoading } = useQuery<CommunityWithOwner[]>({
    queryKey: ['/api/communities/joined'],
  });

  const filteredCommunities = searchQuery.trim()
    ? allCommunities.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allCommunities;

  if (selectedSlug) {
    return (
      <CommunityDetailView
        slug={selectedSlug}
        onBack={() => setSelectedSlug(null)}
      />
    );
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-6 pb-24 lg:pb-6">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Communities</h1>
          <p className="text-sm text-muted-foreground">Join groups and connect with others</p>
        </div>
        <Button onClick={() => setShowCreateCommunity(true)} data-testid="button-create-community">
          <Plus className="h-4 w-4 mr-2" />
          Create
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-2 mb-6">
          <TabsTrigger value="discover" className="gap-2" data-testid="tab-discover">
            <TrendingUp className="h-4 w-4" />
            Discover
          </TabsTrigger>
          <TabsTrigger value="joined" className="gap-2" data-testid="tab-joined">
            <Users className="h-4 w-4" />
            My Communities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="mt-0">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-communities"
              />
            </div>
          </div>

          {allLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map(i => (
                <Card key={i}>
                  <div className="h-24">
                    <Skeleton className="h-full w-full" />
                  </div>
                  <CardContent className="pt-8 pb-4">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3 mt-1" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredCommunities.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">
                  {searchQuery ? "No communities found matching your search" : "No communities yet. Create the first one!"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <AnimatePresence>
                {filteredCommunities.map(community => (
                  <CommunityCard
                    key={community.id}
                    community={community}
                    onClick={() => setSelectedSlug(community.slug)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>

        <TabsContent value="joined" className="mt-0">
          {joinedLoading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2].map(i => (
                <Card key={i}>
                  <div className="h-24">
                    <Skeleton className="h-full w-full" />
                  </div>
                  <CardContent className="pt-8 pb-4">
                    <Skeleton className="h-5 w-32 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : joinedCommunities.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground mb-4">You haven't joined any communities yet</p>
                <Button variant="outline" onClick={() => setActiveTab("discover")}>
                  <Search className="h-4 w-4 mr-2" />
                  Browse Communities
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <AnimatePresence>
                {joinedCommunities.map(community => (
                  <CommunityCard
                    key={community.id}
                    community={community}
                    onClick={() => setSelectedSlug(community.slug)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CreateCommunityDialog
        open={showCreateCommunity}
        onOpenChange={setShowCreateCommunity}
      />
    </div>
  );
}
