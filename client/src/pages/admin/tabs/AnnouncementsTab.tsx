import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Megaphone } from "lucide-react";
import { AnnouncementForm, AnnouncementList } from "../components";
import type { Announcement } from "@shared/schema";
import type { AnnouncementFormData } from "../types";

const defaultFormData: AnnouncementFormData = {
  title: "",
  content: "",
  type: "info",
  category: "update",
  priority: "normal",
  isPinned: false,
  isPublished: true,
};

export function AnnouncementsTab() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [formData, setFormData] = useState<AnnouncementFormData>(defaultFormData);

  const { data: announcements, isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/admin/announcements"],
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: async (data: AnnouncementFormData) => {
      return await apiRequest("POST", "/api/announcements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      setDialogOpen(false);
      setFormData(defaultFormData);
      toast({
        title: "Success",
        description: "Announcement created and broadcast to all users",
      });
    },
  });

  const updateAnnouncementMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<AnnouncementFormData> }) => {
      return await apiRequest("PATCH", `/api/announcements/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      setDialogOpen(false);
      setEditingAnnouncement(null);
      toast({
        title: "Success",
        description: "Announcement updated successfully",
      });
    },
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/announcements/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/announcements/active"] });
      toast({
        title: "Success",
        description: "Announcement deleted successfully",
      });
    },
  });

  const handleOpenDialog = (announcement?: Announcement) => {
    if (announcement) {
      setEditingAnnouncement(announcement);
      setFormData({
        title: announcement.title,
        content: announcement.content,
        type: (announcement.type || "info") as "info" | "warning" | "success",
        category: (announcement.category || "update") as "update" | "feature" | "alert",
        priority: (announcement.priority || "normal") as "low" | "normal" | "high",
        isPinned: announcement.isPinned || false,
        isPublished: announcement.isPublished || true,
      });
    } else {
      setEditingAnnouncement(null);
      setFormData(defaultFormData);
    }
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (editingAnnouncement) {
      updateAnnouncementMutation.mutate({ id: editingAnnouncement.id, data: formData });
    } else {
      createAnnouncementMutation.mutate(formData);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Campus Updates Management
          </CardTitle>
        </div>
        <AnnouncementForm
          isOpen={dialogOpen}
          onOpenChange={setDialogOpen}
          formData={formData}
          onFormChange={setFormData}
          onSubmit={handleSubmit}
          isEditing={!!editingAnnouncement}
          isPending={createAnnouncementMutation.isPending || updateAnnouncementMutation.isPending}
          onNewClick={() => handleOpenDialog()}
        />
      </CardHeader>
      <CardContent>
        <AnnouncementList
          announcements={announcements}
          isLoading={isLoading}
          onEdit={handleOpenDialog}
          onDelete={(id) => deleteAnnouncementMutation.mutate(id)}
          onCreateNew={() => handleOpenDialog()}
          isDeletePending={deleteAnnouncementMutation.isPending}
        />
      </CardContent>
    </Card>
  );
}
