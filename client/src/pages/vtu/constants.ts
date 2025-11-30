import type { NetworkInfo, ValidityFilter, PlanTypeFilter, DataSizeFilter } from "./types";

export const NETWORKS: NetworkInfo[] = [
  {
    id: "mtn",
    name: "MTN",
    displayName: "MTN",
    color: "bg-yellow-500",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    textColor: "text-yellow-700 dark:text-yellow-300",
    prefixes: ["0803", "0806", "0703", "0704", "0706", "0810", "0813", "0814", "0816", "0903", "0906", "0913", "0916", "0702"],
  },
  {
    id: "glo",
    name: "GLO",
    displayName: "GLO",
    color: "bg-green-600",
    bgColor: "bg-green-100 dark:bg-green-900/30",
    textColor: "text-green-700 dark:text-green-300",
    prefixes: ["0805", "0807", "0705", "0815", "0811", "0905", "0915"],
  },
  {
    id: "airtel",
    name: "Airtel",
    displayName: "Airtel",
    color: "bg-red-500",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    textColor: "text-red-700 dark:text-red-300",
    prefixes: ["0802", "0808", "0708", "0812", "0701", "0902", "0907", "0901", "0912"],
  },
  {
    id: "9mobile",
    name: "9mobile",
    displayName: "9mobile",
    color: "bg-emerald-500",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    textColor: "text-emerald-700 dark:text-emerald-300",
    prefixes: ["0809", "0817", "0818", "0908", "0909"],
  },
];

export const AIRTIME_AMOUNTS = [50, 100, 200, 500, 1000, 2000, 5000, 10000];

export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
];

export const VALIDITY_OPTIONS: { value: ValidityFilter; label: string }[] = [
  { value: "all", label: "All Validity" },
  { value: "daily", label: "1-3 Days" },
  { value: "weekly", label: "7 Days" },
  { value: "monthly", label: "30 Days" },
];

export const PLAN_TYPE_OPTIONS: { value: PlanTypeFilter; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "sme", label: "SME" },
  { value: "direct", label: "Direct" },
  { value: "cg", label: "Corporate Gifting" },
];

export const DATA_SIZE_OPTIONS: { value: DataSizeFilter; label: string }[] = [
  { value: "all", label: "All Sizes" },
  { value: "small", label: "< 1GB" },
  { value: "medium", label: "1GB - 3GB" },
  { value: "large", label: "3GB - 10GB" },
  { value: "xlarge", label: "> 10GB" },
];
