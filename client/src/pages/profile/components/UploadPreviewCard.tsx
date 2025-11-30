import { Loader2, X } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UploadPreviewCardProps {
  selectedFile: File;
  previewUrl: string | null;
  initials: string;
  isUploading: boolean;
  onCancel: () => void;
  onUpload: () => void;
}

export function UploadPreviewCard({
  selectedFile,
  previewUrl,
  initials,
  isUploading,
  onCancel,
  onUpload,
}: UploadPreviewCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mt-4"
    >
      <Card className="max-w-md">
        <CardContent className="pt-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={previewUrl || undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="text-left">
                <p className="text-sm font-medium">New profile picture</p>
                <p className="text-xs text-muted-foreground">{selectedFile.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onCancel}
                disabled={isUploading}
                data-testid="button-cancel-upload"
              >
                <X className="h-4 w-4" />
              </Button>
              <Button
                onClick={onUpload}
                disabled={isUploading}
                data-testid="button-upload-avatar"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Upload"
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
