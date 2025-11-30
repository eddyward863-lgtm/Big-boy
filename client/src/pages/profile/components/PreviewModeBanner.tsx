import { Eye } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PreviewModeBannerProps {
  onClose: () => void;
}

export function PreviewModeBanner({ onClose }: PreviewModeBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="mt-4"
    >
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              <span className="text-sm">
                Preview mode: See how others view your profile
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              data-testid="button-close-preview-banner"
            >
              Back to Edit
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
