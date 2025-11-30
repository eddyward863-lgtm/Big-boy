import type { StudyMaterial, User } from "@shared/schema";
import type { LucideIcon } from "lucide-react";

export type StudyMaterialWithUploader = StudyMaterial & { uploader: User };

export interface MaterialFilters {
  level: string;
  faculty: string;
  materialType: string;
}

export interface LevelOption {
  value: string;
  label: string;
}

export interface MaterialTypeOption {
  value: string;
  label: string;
  icon: LucideIcon;
}

export interface FacultyOption {
  value: string;
  label: string;
}

export interface UploadFormData {
  title: string;
  description: string;
  courseCode: string;
  courseName: string;
  faculty: string;
  department: string;
  level: string;
  materialType: string;
  semester: string;
  academicYear: string;
  price: string;
  isFree: boolean;
}
