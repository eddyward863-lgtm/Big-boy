import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { MaterialTypeIcon } from "./MaterialTypeIcon";
import { MATERIAL_TYPES } from "../constants";
import type { StudyMaterialWithUploader } from "../types";

interface MaterialCardProps {
  material: StudyMaterialWithUploader;
  onView: (material: StudyMaterialWithUploader) => void;
  onPurchase: (material: StudyMaterialWithUploader) => void;
  currentUserId?: string;
}

export function MaterialCard({ 
  material, 
  onView, 
  currentUserId,
}: MaterialCardProps) {
  const isFree = material.isFree;
  const price = parseFloat(material.price || "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        className="overflow-visible cursor-pointer transition-all duration-200" 
        onClick={() => onView(material)}
        data-testid={`card-material-${material.id}`}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <MaterialTypeIcon type={material.materialType} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm truncate" data-testid={`text-title-${material.id}`}>
                    {material.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {material.courseCode} {material.courseName && `- ${material.courseName}`}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  {isFree ? (
                    <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-600 dark:text-green-400">
                      Free
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      {"\u20A6"}{price.toLocaleString()}
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge variant="outline" className="text-xs">
                  {material.level}
                </Badge>
                <Badge variant="outline" className="text-xs gap-1">
                  <MaterialTypeIcon type={material.materialType} />
                  {MATERIAL_TYPES.find(t => t.value === material.materialType)?.label || material.materialType}
                </Badge>
              </div>

              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {material.views || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <Download className="h-3 w-3" />
                    {material.downloads || 0}
                  </span>
                  {(material.rating && parseFloat(material.rating) > 0) && (
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                      {parseFloat(material.rating).toFixed(1)}
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {material.createdAt && formatDistanceToNow(new Date(material.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
