import { NETWORKS, DAYS_OF_WEEK } from "./constants";
import type { NetworkInfo, ScheduledVtuPurchase } from "./types";

export function detectNetwork(phoneNumber: string): NetworkInfo | null {
  const cleaned = phoneNumber.replace(/\D/g, "");
  if (cleaned.length < 4) return null;
  
  const prefix = cleaned.startsWith("234") 
    ? "0" + cleaned.slice(3, 6) 
    : cleaned.slice(0, 4);
  
  for (const network of NETWORKS) {
    if (network.prefixes.includes(prefix)) {
      return network;
    }
  }
  return null;
}

export function validatePhoneNumber(phone: string): { valid: boolean; message: string } {
  const cleaned = phone.replace(/\D/g, "");
  
  if (!cleaned) {
    return { valid: false, message: "" };
  }
  
  if (cleaned.startsWith("234")) {
    if (cleaned.length !== 13) {
      return { valid: false, message: "Phone number must be 13 digits when starting with 234" };
    }
    return { valid: true, message: "" };
  }
  
  if (cleaned.startsWith("0")) {
    if (cleaned.length !== 11) {
      return { valid: false, message: "Phone number must be 11 digits" };
    }
    return { valid: true, message: "" };
  }
  
  return { valid: false, message: "Phone number must start with 0 or 234" };
}

export function getDaySuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
}

export function getFrequencyLabel(schedule: ScheduledVtuPurchase): string {
  switch (schedule.frequency) {
    case "daily":
      return `Daily at ${schedule.timeOfDay}`;
    case "weekly":
      return `${DAYS_OF_WEEK.find(d => d.value === schedule.dayOfWeek)?.label || ""} at ${schedule.timeOfDay}`;
    case "monthly":
      return `${schedule.dayOfMonth}${getDaySuffix(schedule.dayOfMonth || 1)} of each month at ${schedule.timeOfDay}`;
    default:
      return schedule.frequency || "";
  }
}

export function parseBulkPhoneNumbers(text: string): string[] {
  if (!text.trim()) return [];
  
  const numbers = text
    .split(/[,;\n\r\t]+/)
    .map(n => n.trim().replace(/\D/g, ""))
    .filter(n => n.length >= 10 && n.length <= 13);
  
  return [...new Set(numbers)];
}

export function parseDataSize(dataAmount: string): number {
  const match = dataAmount.match(/(\d+(?:\.\d+)?)\s*(MB|GB|TB)/i);
  if (!match) return 0;
  
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  
  switch (unit) {
    case "TB": return value * 1024 * 1024;
    case "GB": return value * 1024;
    case "MB": return value;
    default: return value;
  }
}
