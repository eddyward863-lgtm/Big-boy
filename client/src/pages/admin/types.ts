import type { User, Product, Announcement, KycVerification, PlatformSetting } from "@shared/schema";

export interface KycVerificationWithUser extends KycVerification {
  user?: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    phoneNumber: string | null;
  };
}

export interface AnnouncementFormData {
  title: string;
  content: string;
  type: "info" | "warning" | "success";
  category: "update" | "feature" | "alert";
  priority: "low" | "normal" | "high";
  isPinned: boolean;
  isPublished: boolean;
}

export interface KycReviewData {
  action: "approve" | "reject";
  notes: string;
  rejectionReason: string;
}

export interface TableMetric {
  table_name: string;
  row_estimate: number;
  total_size_bytes: number;
  indexes_size_bytes: number;
  table_size_bytes: number;
}

export interface TableMetrics {
  tables: TableMetric[];
  totalDatabaseSize: number;
}

export interface ConnectionState {
  state: string;
  count: number;
}

export interface ActivityMetrics {
  connectionsByState: ConnectionState[];
  totalConnections: number;
  maxConnectionAge: number;
}

export interface PerformanceMetrics {
  queryStats: any[];
  databaseStats: {
    deadlocks: number;
    temp_files: number;
    temp_bytes: number;
  };
  extensionAvailable: boolean;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  valueClassName?: string;
  testId?: string;
}
