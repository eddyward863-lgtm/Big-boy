import { FileText } from "lucide-react";
import { MATERIAL_TYPES } from "../constants";

interface MaterialTypeIconProps {
  type: string;
  className?: string;
}

export function MaterialTypeIcon({ type, className = "h-4 w-4" }: MaterialTypeIconProps) {
  const MaterialIcon = MATERIAL_TYPES.find(t => t.value === type)?.icon || FileText;
  return <MaterialIcon className={className} />;
}
