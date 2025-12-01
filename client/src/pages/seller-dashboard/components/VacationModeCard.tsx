import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Palmtree, 
  CalendarIcon, 
  MessageSquare, 
  Store, 
  AlertCircle,
  Check
} from "lucide-react";
import { format, isBefore, startOfToday } from "date-fns";

interface VacationModeData {
  enabled: boolean;
  endDate: string | null;
  message: string | null;
}

export function VacationModeCard() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [returnDate, setReturnDate] = useState<Date | undefined>();
  const [awayMessage, setAwayMessage] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const { data: vacationData, isLoading } = useQuery<VacationModeData>({
    queryKey: ["/api/users/me/vacation-mode"],
  });

  useEffect(() => {
    if (vacationData) {
      setEnabled(vacationData.enabled);
      setReturnDate(vacationData.endDate ? new Date(vacationData.endDate) : undefined);
      setAwayMessage(vacationData.message || "");
    }
  }, [vacationData]);

  const updateMutation = useMutation({
    mutationFn: async (data: { enabled: boolean; endDate?: string | null; message?: string | null }) => {
      return await apiRequest("PUT", "/api/users/me/vacation-mode", data);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/me/vacation-mode"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my-listings"] });
      setIsEditing(false);
      toast({
        title: data.message || "Success",
        description: enabled 
          ? "Your store is now on vacation mode. Listings are hidden."
          : "Vacation mode disabled. Your listings are visible again.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update vacation mode",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      enabled,
      endDate: returnDate ? returnDate.toISOString() : null,
      message: awayMessage.trim() || null,
    });
  };

  const handleQuickToggle = () => {
    const newEnabled = !enabled;
    setEnabled(newEnabled);
    
    if (!newEnabled) {
      updateMutation.mutate({
        enabled: false,
        endDate: null,
        message: null,
      });
    } else {
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    if (vacationData) {
      setEnabled(vacationData.enabled);
      setReturnDate(vacationData.endDate ? new Date(vacationData.endDate) : undefined);
      setAwayMessage(vacationData.message || "");
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  const isActive = vacationData?.enabled;

  return (
    <Card className={isActive ? "border-amber-500/50" : undefined}>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
              isActive 
                ? "bg-amber-100 dark:bg-amber-900/30" 
                : "bg-muted"
            }`}>
              <Palmtree className={`h-5 w-5 ${isActive ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-lg">Vacation Mode</CardTitle>
                {isActive && (
                  <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                    Active
                  </Badge>
                )}
              </div>
              <CardDescription>
                Take a break from selling while keeping your store
              </CardDescription>
            </div>
          </div>
          {!isEditing && (
            <Switch
              checked={enabled}
              onCheckedChange={handleQuickToggle}
              disabled={updateMutation.isPending}
              data-testid="switch-vacation-mode"
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isActive && !isEditing && (
          <div className="space-y-3 p-4 rounded-md bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-2 text-sm">
              <Store className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Your listings are currently hidden from buyers</span>
            </div>
            {vacationData?.endDate && (
              <div className="flex items-center gap-2 text-sm">
                <CalendarIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>
                  Returning: {format(new Date(vacationData.endDate), "MMMM d, yyyy")}
                </span>
              </div>
            )}
            {vacationData?.message && (
              <div className="flex items-start gap-2 text-sm">
                <MessageSquare className="h-4 w-4 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span className="text-muted-foreground italic">"{vacationData.message}"</span>
              </div>
            )}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsEditing(true)}
              className="mt-2"
              data-testid="button-edit-vacation"
            >
              Edit Settings
            </Button>
          </div>
        )}

        {(isEditing || (!isActive && !isEditing)) && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50">
              <div className="flex items-center gap-2">
                <Switch
                  id="vacation-toggle"
                  checked={enabled}
                  onCheckedChange={setEnabled}
                  disabled={updateMutation.isPending}
                  data-testid="switch-vacation-mode-edit"
                />
                <Label htmlFor="vacation-toggle" className="cursor-pointer">
                  Enable vacation mode
                </Label>
              </div>
            </div>

            {enabled && (
              <>
                <div className="space-y-2">
                  <Label>Return Date (optional)</Label>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                        data-testid="button-return-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {returnDate ? format(returnDate, "PPP") : "Select return date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={returnDate}
                        onSelect={(date) => {
                          setReturnDate(date);
                          setCalendarOpen(false);
                        }}
                        disabled={(date) => isBefore(date, startOfToday())}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <p className="text-xs text-muted-foreground">
                    Let buyers know when you'll be back
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="away-message">Away Message (optional)</Label>
                  <Textarea
                    id="away-message"
                    placeholder="I'm currently on vacation and will respond to messages when I return..."
                    value={awayMessage}
                    onChange={(e) => setAwayMessage(e.target.value.slice(0, 500))}
                    rows={3}
                    className="resize-none"
                    data-testid="textarea-away-message"
                  />
                  <p className="text-xs text-muted-foreground text-right">
                    {awayMessage.length}/500 characters
                  </p>
                </div>

                <div className="flex items-start gap-2 p-3 rounded-md bg-blue-50 dark:bg-blue-900/10 text-sm">
                  <AlertCircle className="h-4 w-4 mt-0.5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <div className="space-y-1">
                    <p className="font-medium text-blue-800 dark:text-blue-300">What happens when vacation mode is on:</p>
                    <ul className="text-blue-700 dark:text-blue-400 space-y-0.5 text-xs">
                      <li>• All your listings will be hidden from buyers</li>
                      <li>• Your profile will show an "On Vacation" badge</li>
                      <li>• Buyers will see your away message when messaging you</li>
                      <li>• Your listings return automatically when you disable vacation mode</li>
                    </ul>
                  </div>
                </div>
              </>
            )}

            {isEditing && (
              <div className="flex gap-2 justify-end pt-2">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={updateMutation.isPending}
                  data-testid="button-cancel-vacation"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  data-testid="button-save-vacation"
                >
                  {updateMutation.isPending ? (
                    "Saving..."
                  ) : (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}

            {!isEditing && enabled && (
              <Button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="w-full"
                data-testid="button-enable-vacation"
              >
                {updateMutation.isPending ? "Enabling..." : "Enable Vacation Mode"}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
