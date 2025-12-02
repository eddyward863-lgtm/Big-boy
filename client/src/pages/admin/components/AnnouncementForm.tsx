import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Megaphone, Sparkles, AlertTriangle, Pin, Plus, Info, CheckCircle2 } from "lucide-react";
import type { Announcement } from "@shared/schema";
import type { AnnouncementFormData } from "../types";

interface AnnouncementFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: AnnouncementFormData;
  onFormChange: (data: AnnouncementFormData) => void;
  onSubmit: () => void;
  isEditing: boolean;
  isPending: boolean;
  onNewClick: () => void;
}

export function AnnouncementForm({
  isOpen,
  onOpenChange,
  formData,
  onFormChange,
  onSubmit,
  isEditing,
  isPending,
  onNewClick,
}: AnnouncementFormProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onNewClick} data-testid="button-new-announcement">
          <Plus className="h-4 w-4 mr-2" />
          New Announcement
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Announcement" : "Create New Announcement"}</DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Update the announcement details below." 
              : "Create a new announcement to share with all users."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => onFormChange({ ...formData, title: e.target.value })}
              placeholder="Announcement title"
              data-testid="input-announcement-title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => onFormChange({ ...formData, content: e.target.value })}
              placeholder="Write the announcement content..."
              className="min-h-32"
              data-testid="input-announcement-content"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Banner Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value: "info" | "warning" | "success") => 
                onFormChange({ ...formData, type: value })
              }
            >
              <SelectTrigger data-testid="select-announcement-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="info">
                  <span className="flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-500" />
                    Info (Blue)
                  </span>
                </SelectItem>
                <SelectItem value="warning">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    Warning (Yellow)
                  </span>
                </SelectItem>
                <SelectItem value="success">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Success (Green)
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value: "update" | "feature" | "alert") => 
                  onFormChange({ ...formData, category: value })
                }
              >
                <SelectTrigger data-testid="select-announcement-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="update">
                    <span className="flex items-center gap-2">
                      <Megaphone className="h-4 w-4" />
                      Update
                    </span>
                  </SelectItem>
                  <SelectItem value="feature">
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      New Feature
                    </span>
                  </SelectItem>
                  <SelectItem value="alert">
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Alert
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: "low" | "normal" | "high") => 
                  onFormChange({ ...formData, priority: value })
                }
              >
                <SelectTrigger data-testid="select-announcement-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="isPinned"
                  checked={formData.isPinned}
                  onCheckedChange={(checked) => 
                    onFormChange({ ...formData, isPinned: checked })
                  }
                />
                <Label htmlFor="isPinned" className="flex items-center gap-1">
                  <Pin className="h-4 w-4" />
                  Pin to top
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isPublished"
                  checked={formData.isPublished}
                  onCheckedChange={(checked) => 
                    onFormChange({ ...formData, isPublished: checked })
                  }
                />
                <Label htmlFor="isPublished">Publish immediately</Label>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={onSubmit}
            disabled={!formData.title || !formData.content || isPending}
            data-testid="button-submit-announcement"
          >
            {isPending ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
