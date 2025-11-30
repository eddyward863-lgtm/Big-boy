import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Eye, Download, Star, FileText, ShoppingCart, Wallet } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { MaterialTypeIcon } from "./MaterialTypeIcon";
import { MATERIAL_TYPES } from "../constants";
import type { StudyMaterialWithUploader } from "../types";

interface MaterialDetailDialogProps {
  material: StudyMaterialWithUploader | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPurchase: (material: StudyMaterialWithUploader) => void;
  onDownload: (material: StudyMaterialWithUploader) => void;
  currentUserId?: string;
}

export function MaterialDetailDialog({ 
  material, 
  open, 
  onOpenChange,
  onPurchase,
  onDownload,
  currentUserId,
}: MaterialDetailDialogProps) {
  const { data: walletData } = useQuery<{ balance: string }>({
    queryKey: ["/api/wallet"],
  });

  const { data: detailData } = useQuery<StudyMaterialWithUploader & { hasPurchased: boolean }>({
    queryKey: ["/api/study-materials", material?.id],
    enabled: !!material?.id && open,
  });

  if (!material) return null;

  const isOwner = material.uploaderId === currentUserId;
  const isFree = material.isFree;
  const hasPurchased = detailData?.hasPurchased || false;
  const canAccess = isOwner || hasPurchased || isFree;
  const price = parseFloat(material.price || "0");
  const walletBalance = parseFloat(walletData?.balance || "0");
  const canAfford = walletBalance >= price;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MaterialTypeIcon type={material.materialType} />
            {material.title}
          </DialogTitle>
          <DialogDescription>
            {material.courseCode} {material.courseName && `- ${material.courseName}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">{material.level}</Badge>
            <Badge variant="outline" className="gap-1">
              <MaterialTypeIcon type={material.materialType} />
              {MATERIAL_TYPES.find(t => t.value === material.materialType)?.label}
            </Badge>
            {material.faculty && (
              <Badge variant="outline">{material.faculty}</Badge>
            )}
            {isFree ? (
              <Badge className="bg-green-500/10 text-green-600 dark:text-green-400">Free</Badge>
            ) : (
              <Badge className="bg-primary/10 text-primary">{"\u20A6"}{price.toLocaleString()}</Badge>
            )}
          </div>

          {material.description && (
            <div className="p-4 rounded-lg bg-muted/50">
              <p className="text-sm">{material.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Eye className="h-4 w-4" />
              <span>{material.views || 0} views</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Download className="h-4 w-4" />
              <span>{material.downloads || 0} downloads</span>
            </div>
            {material.rating && parseFloat(material.rating) > 0 && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                <span>{parseFloat(material.rating).toFixed(1)} ({material.ratingCount} ratings)</span>
              </div>
            )}
            {material.fileSize && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileText className="h-4 w-4" />
                <span>{(material.fileSize / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Uploaded by</span>
            <span className="font-medium text-foreground">
              {material.uploader.firstName} {material.uploader.lastName}
            </span>
            <span>
              {material.createdAt && formatDistanceToNow(new Date(material.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {canAccess ? (
            <Button onClick={() => onDownload(material)} className="w-full sm:w-auto" data-testid="button-download">
              <Download className="mr-2 h-4 w-4" />
              Download Material
            </Button>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm text-muted-foreground w-full sm:w-auto">
                <Wallet className="h-4 w-4" />
                <span>Balance: {"\u20A6"}{walletBalance.toLocaleString()}</span>
              </div>
              <Button 
                onClick={() => onPurchase(material)} 
                disabled={!canAfford}
                className="w-full sm:w-auto"
                data-testid="button-purchase"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {canAfford ? `Purchase for \u20A6${price.toLocaleString()}` : "Insufficient Balance"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
