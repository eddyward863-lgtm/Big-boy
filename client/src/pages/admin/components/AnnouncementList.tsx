import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone, Sparkles, AlertTriangle, Pin, Trash2, Edit, Plus, Info, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Announcement } from "@shared/schema";

interface AnnouncementListProps {
  announcements: Announcement[] | undefined;
  isLoading: boolean;
  onEdit: (announcement: Announcement) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
  isDeletePending: boolean;
}

const typeConfig = {
  info: { icon: Info, label: "Info", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30" },
  warning: { icon: AlertTriangle, label: "Warning", className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30" },
  success: { icon: CheckCircle2, label: "Success", className: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" },
};

const categoryConfig = {
  update: { icon: Megaphone, className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30" },
  feature: { icon: Sparkles, className: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" },
  alert: { icon: AlertTriangle, className: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30" },
};

export function AnnouncementList({
  announcements,
  isLoading,
  onEdit,
  onDelete,
  onCreateNew,
  isDeletePending,
}: AnnouncementListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  if (!announcements || announcements.length === 0) {
    return (
      <div className="text-center py-12">
        <Megaphone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="font-semibold mb-2">No Announcements Yet</h3>
        <p className="text-muted-foreground mb-4">Create your first announcement to inform users about updates.</p>
        <Button onClick={onCreateNew} data-testid="button-create-first-announcement">
          <Plus className="h-4 w-4 mr-2" />
          Create Announcement
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {announcements.map((announcement) => {
        const tConfig = typeConfig[(announcement.type as keyof typeof typeConfig) || "info"] || typeConfig.info;
        const TypeIcon = tConfig.icon;
        const cConfig = categoryConfig[announcement.category as keyof typeof categoryConfig] || categoryConfig.update;
        const CategoryIcon = cConfig.icon;
        
        return (
          <div 
            key={announcement.id} 
            className={`border rounded-lg p-4 ${!announcement.isPublished ? 'opacity-60' : ''}`}
            data-testid={`card-admin-announcement-${announcement.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Badge className={tConfig.className} variant="outline">
                    <TypeIcon className="h-3 w-3 mr-1" />
                    {tConfig.label}
                  </Badge>
                  <Badge className={cConfig.className} variant="outline">
                    <CategoryIcon className="h-3 w-3 mr-1" />
                    {announcement.category}
                  </Badge>
                  {announcement.isPinned && (
                    <Badge variant="secondary" className="gap-1">
                      <Pin className="h-3 w-3" />
                      Pinned
                    </Badge>
                  )}
                  {!announcement.isPublished && (
                    <Badge variant="outline">Draft</Badge>
                  )}
                  {announcement.priority === "high" && (
                    <Badge variant="destructive" className="text-xs">High Priority</Badge>
                  )}
                </div>
                <h3 className="font-semibold text-lg mb-1">{announcement.title}</h3>
                <p className="text-muted-foreground text-sm line-clamp-2">{announcement.content}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {announcement.createdAt && formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                  {announcement.views !== null && ` · ${announcement.views} views`}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onEdit(announcement)}
                  data-testid={`button-edit-announcement-${announcement.id}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onDelete(announcement.id)}
                  disabled={isDeletePending}
                  data-testid={`button-delete-announcement-${announcement.id}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
