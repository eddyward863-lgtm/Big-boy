import {
  FileText,
  BookOpen,
  GraduationCap,
  FlaskConical,
  Lightbulb,
  ClipboardList,
  FolderOpen,
} from "lucide-react";
import type { LevelOption, MaterialTypeOption, FacultyOption } from "./types";

export const LEVELS: LevelOption[] = [
  { value: "all", label: "All Levels" },
  { value: "100L", label: "100 Level" },
  { value: "200L", label: "200 Level" },
  { value: "300L", label: "300 Level" },
  { value: "400L", label: "400 Level" },
  { value: "500L", label: "500 Level" },
  { value: "postgraduate", label: "Postgraduate" },
];

export const MATERIAL_TYPES: MaterialTypeOption[] = [
  { value: "all", label: "All Types", icon: FolderOpen },
  { value: "past_question", label: "Past Questions", icon: ClipboardList },
  { value: "lecture_note", label: "Lecture Notes", icon: FileText },
  { value: "handout", label: "Handouts", icon: BookOpen },
  { value: "summary", label: "Summaries", icon: Lightbulb },
  { value: "textbook", label: "Textbooks", icon: BookOpen },
  { value: "lab_report", label: "Lab Reports", icon: FlaskConical },
  { value: "project", label: "Projects", icon: GraduationCap },
];

export const FACULTIES: FacultyOption[] = [
  { value: "all", label: "All Faculties" },
  { value: "Sciences", label: "Faculty of Sciences" },
  { value: "Arts", label: "Faculty of Arts" },
  { value: "Social Sciences", label: "Faculty of Social Sciences" },
  { value: "Education", label: "Faculty of Education" },
  { value: "Engineering", label: "Faculty of Engineering" },
  { value: "Law", label: "Faculty of Law" },
  { value: "Agriculture", label: "Faculty of Agriculture" },
  { value: "Management Sciences", label: "Faculty of Management Sciences" },
];

export const DEFAULT_FILTERS = {
  level: "all",
  faculty: "all",
  materialType: "all",
};

export const INITIAL_UPLOAD_FORM_DATA = {
  title: "",
  description: "",
  courseCode: "",
  courseName: "",
  faculty: "",
  department: "",
  level: "100L",
  materialType: "past_question",
  semester: "",
  academicYear: "",
  price: "0",
  isFree: true,
};

export const ACCEPTED_FILE_TYPES = ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.avi,.mkv,.webm";
