import { useMemo } from "react";
import { Shield } from "lucide-react";
import { calculatePasswordStrength } from "./utils";

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const result = useMemo(() => calculatePasswordStrength(password), [password]);
  
  if (!password) return null;

  const strengthConfig = {
    weak: { 
      color: "bg-red-500 dark:bg-red-400", 
      width: "33%", 
      text: "Weak",
      textColor: "text-red-600 dark:text-red-400"
    },
    medium: { 
      color: "bg-yellow-500 dark:bg-yellow-400", 
      width: "66%", 
      text: "Medium",
      textColor: "text-yellow-600 dark:text-yellow-400"
    },
    strong: { 
      color: "bg-green-500 dark:bg-green-400", 
      width: "100%", 
      text: "Strong",
      textColor: "text-green-600 dark:text-green-400"
    },
  };

  const config = strengthConfig[result.strength];

  return (
    <div className="space-y-1 mt-1.5" data-testid="password-strength-indicator">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Shield className={`h-3 w-3 ${config.textColor}`} />
          <span className={`text-xs font-medium ${config.textColor}`} data-testid="password-strength-text">
            {config.text}
          </span>
        </div>
      </div>
      <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${config.color}`}
          style={{ width: config.width }}
          data-testid="password-strength-bar"
        />
      </div>
      <div className="flex flex-wrap gap-1 text-[10px]">
        <span className={result.requirements.minLength ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
          8+ chars
        </span>
        <span className="text-muted-foreground">|</span>
        <span className={result.requirements.hasLowercase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
          a-z
        </span>
        <span className="text-muted-foreground">|</span>
        <span className={result.requirements.hasUppercase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
          A-Z
        </span>
        <span className="text-muted-foreground">|</span>
        <span className={result.requirements.hasNumber ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
          0-9
        </span>
        <span className="text-muted-foreground">|</span>
        <span className={result.requirements.hasSpecialChar ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
          !@#$
        </span>
      </div>
    </div>
  );
}
