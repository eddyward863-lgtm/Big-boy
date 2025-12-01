import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { Clock, AlertTriangle } from "lucide-react";
import { calculateTimeRemaining } from "./hooks/useFlashSales";

interface CountdownTimerProps {
  endTime: Date | string;
  onExpire?: () => void;
  size?: "sm" | "md" | "lg";
  showDays?: boolean;
  className?: string;
}

export function CountdownTimer({
  endTime,
  onExpire,
  size = "md",
  showDays = true,
  className = "",
}: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(() => calculateTimeRemaining(endTime));

  const updateTimer = useCallback(() => {
    const remaining = calculateTimeRemaining(endTime);
    setTimeRemaining(remaining);
    
    if (remaining.isExpired && onExpire) {
      onExpire();
    }
  }, [endTime, onExpire]);

  useEffect(() => {
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [updateTimer]);

  if (timeRemaining.isExpired) {
    return (
      <Badge variant="destructive" className={`gap-1 ${className}`} data-testid="badge-timer-expired">
        <AlertTriangle className="h-3 w-3" />
        <span>Expired</span>
      </Badge>
    );
  }

  const isUrgent = timeRemaining.total < 1000 * 60 * 60;
  const isVeryUrgent = timeRemaining.total < 1000 * 60 * 15;

  const sizeClasses = {
    sm: "text-xs gap-0.5",
    md: "text-sm gap-1",
    lg: "text-base gap-1.5",
  };

  const timeBoxClasses = {
    sm: "min-w-[24px] px-1 py-0.5 text-xs",
    md: "min-w-[32px] px-1.5 py-1 text-sm",
    lg: "min-w-[40px] px-2 py-1.5 text-base",
  };

  const formatNumber = (num: number): string => num.toString().padStart(2, "0");

  return (
    <div
      className={`flex items-center ${sizeClasses[size]} ${className}`}
      data-testid="countdown-timer"
    >
      <Clock className={`${size === "sm" ? "h-3 w-3" : size === "md" ? "h-4 w-4" : "h-5 w-5"} ${isUrgent ? "text-red-500" : "text-muted-foreground"}`} />
      <div className="flex items-center gap-0.5">
        {showDays && timeRemaining.days > 0 && (
          <>
            <TimeBox value={timeRemaining.days} label="d" size={size} sizeClass={timeBoxClasses[size]} />
            <span className="text-muted-foreground">:</span>
          </>
        )}
        <TimeBox
          value={timeRemaining.hours}
          label="h"
          size={size}
          sizeClass={timeBoxClasses[size]}
          isUrgent={isUrgent}
          isVeryUrgent={isVeryUrgent}
        />
        <span className={isUrgent ? "text-red-500" : "text-muted-foreground"}>:</span>
        <TimeBox
          value={timeRemaining.minutes}
          label="m"
          size={size}
          sizeClass={timeBoxClasses[size]}
          isUrgent={isUrgent}
          isVeryUrgent={isVeryUrgent}
        />
        <span className={isUrgent ? "text-red-500" : "text-muted-foreground"}>:</span>
        <TimeBox
          value={timeRemaining.seconds}
          label="s"
          size={size}
          sizeClass={timeBoxClasses[size]}
          isUrgent={isUrgent}
          isVeryUrgent={isVeryUrgent}
          animate
        />
      </div>
    </div>
  );
}

interface TimeBoxProps {
  value: number;
  label: string;
  size: "sm" | "md" | "lg";
  sizeClass: string;
  isUrgent?: boolean;
  isVeryUrgent?: boolean;
  animate?: boolean;
}

function TimeBox({ value, label, size, sizeClass, isUrgent, isVeryUrgent, animate }: TimeBoxProps) {
  const formatNumber = (num: number): string => num.toString().padStart(2, "0");
  
  const bgClass = isVeryUrgent
    ? "bg-red-500 text-white"
    : isUrgent
    ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
    : "bg-muted text-foreground";

  return (
    <div
      className={`${sizeClass} ${bgClass} rounded-md font-mono font-bold text-center ${
        animate && isVeryUrgent ? "animate-pulse" : ""
      }`}
      data-testid={`time-box-${label}`}
    >
      {formatNumber(value)}
    </div>
  );
}

interface CompactCountdownProps {
  endTime: Date | string;
  onExpire?: () => void;
  className?: string;
}

export function CompactCountdown({ endTime, onExpire, className = "" }: CompactCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState(() => calculateTimeRemaining(endTime));

  useEffect(() => {
    const updateTimer = () => {
      const remaining = calculateTimeRemaining(endTime);
      setTimeRemaining(remaining);
      if (remaining.isExpired && onExpire) {
        onExpire();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [endTime, onExpire]);

  if (timeRemaining.isExpired) {
    return (
      <span className={`text-red-500 font-medium ${className}`} data-testid="compact-timer-expired">
        Expired
      </span>
    );
  }

  const formatTime = () => {
    const { days, hours, minutes, seconds } = timeRemaining;
    if (days > 0) {
      return `${days}d ${hours}h`;
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m ${seconds}s`;
  };

  const isUrgent = timeRemaining.total < 1000 * 60 * 60;

  return (
    <span
      className={`font-medium ${isUrgent ? "text-red-500" : "text-muted-foreground"} ${className}`}
      data-testid="compact-timer"
    >
      {formatTime()} left
    </span>
  );
}
