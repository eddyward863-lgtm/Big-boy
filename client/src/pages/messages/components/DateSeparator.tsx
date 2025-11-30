import { formatDateSeparator } from "../utils";

interface DateSeparatorProps {
  date: Date;
}

export function DateSeparator({ date }: DateSeparatorProps) {
  return (
    <div className="flex items-center justify-center my-4" data-testid="separator-date">
      <div className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-full">
        {formatDateSeparator(date)}
      </div>
    </div>
  );
}
