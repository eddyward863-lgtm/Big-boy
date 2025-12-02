import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { X, Info, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Announcement } from "@shared/schema";

const DISMISSED_KEY = "dismissed_announcements";

const typeConfig = {
  info: {
    icon: Info,
    bgClass: "bg-blue-500/10 dark:bg-blue-500/20",
    textClass: "text-blue-800 dark:text-blue-200",
    borderClass: "border-blue-500/30",
    iconClass: "text-blue-600 dark:text-blue-400",
  },
  warning: {
    icon: AlertTriangle,
    bgClass: "bg-yellow-500/10 dark:bg-yellow-500/20",
    textClass: "text-yellow-800 dark:text-yellow-200",
    borderClass: "border-yellow-500/30",
    iconClass: "text-yellow-600 dark:text-yellow-400",
  },
  success: {
    icon: CheckCircle2,
    bgClass: "bg-green-500/10 dark:bg-green-500/20",
    textClass: "text-green-800 dark:text-green-200",
    borderClass: "border-green-500/30",
    iconClass: "text-green-600 dark:text-green-400",
  },
};

function getDismissedAnnouncements(): Set<string> {
  try {
    const stored = localStorage.getItem(DISMISSED_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return new Set(Array.isArray(parsed) ? parsed : []);
    }
  } catch (e) {
    console.error("Error reading dismissed announcements:", e);
  }
  return new Set();
}

function setDismissedAnnouncement(id: string): void {
  try {
    const dismissed = getDismissedAnnouncements();
    dismissed.add(id);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...dismissed]));
  } catch (e) {
    console.error("Error saving dismissed announcement:", e);
  }
}

export function AnnouncementBanner() {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDismissedIds(getDismissedAnnouncements());
  }, []);

  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements/active"],
    refetchInterval: 60000,
  });

  const handleDismiss = (id: string) => {
    setDismissedAnnouncement(id);
    setDismissedIds(prev => new Set([...prev, id]));
  };

  const visibleAnnouncements = announcements?.filter(
    a => !dismissedIds.has(a.id)
  ) || [];

  if (visibleAnnouncements.length === 0) {
    return null;
  }

  return (
    <div className="w-full z-50" data-testid="announcement-banner-container">
      {visibleAnnouncements.map((announcement) => {
        const announcementType = (announcement.type as keyof typeof typeConfig) || "info";
        const config = typeConfig[announcementType] || typeConfig.info;
        const Icon = config.icon;

        return (
          <div
            key={announcement.id}
            className={`${config.bgClass} ${config.borderClass} border-b px-4 py-3`}
            data-testid={`announcement-banner-${announcement.id}`}
          >
            <div className="container mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Icon className={`h-5 w-5 flex-shrink-0 ${config.iconClass}`} />
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${config.textClass}`}>
                    {announcement.title}
                  </p>
                  <p className={`text-sm ${config.textClass} opacity-80 line-clamp-1`}>
                    {announcement.content}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDismiss(announcement.id)}
                className={`flex-shrink-0 ${config.textClass}`}
                data-testid={`button-dismiss-announcement-${announcement.id}`}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
