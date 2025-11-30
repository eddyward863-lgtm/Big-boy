import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { TabsContent } from "@/components/ui/tabs";
import { MapPin, Eye, Check, X, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SettingsSection, SettingsItem } from "../components/index";
import { useLocationUpdate } from "../hooks";
import type { UserSettings } from "../types";

interface GeneralTabProps {
  settings: UserSettings | undefined;
  onSettingToggle: (key: keyof UserSettings, value: boolean) => void;
  isUpdating: boolean;
}

export function GeneralTab({ settings, onSettingToggle, isUpdating }: GeneralTabProps) {
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const { toast } = useToast();
  const { updateLocation, isUpdating: isUpdatingLocation } = useLocationUpdate();

  const handleGetLocation = () => {
    setIsGettingLocation(true);

    if (!navigator.geolocation) {
      toast({
        title: "Location Not Supported",
        description: "Your browser does not support geolocation.",
        variant: "destructive",
      });
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        updateLocation(
          { latitude: latitude.toString(), longitude: longitude.toString() },
          {
            onSuccess: () => {
              toast({
                title: "Location Updated",
                description: "Your location has been successfully updated.",
              });
              setIsGettingLocation(false);
            },
            onError: () => {
              setIsGettingLocation(false);
            },
          }
        );
      },
      (error) => {
        let errorMessage = "Failed to get your location.";
        switch (error.code) {
          case 1:
            errorMessage = "Location access was denied. Please allow location access in your browser settings.";
            break;
          case 2:
            errorMessage = "Location information is unavailable. Please try again later.";
            break;
          case 3:
            errorMessage = "Location request timed out. Please try again.";
            break;
        }
        toast({
          title: "Location Error",
          description: errorMessage,
          variant: "destructive",
        });
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <TabsContent value="general" className="space-y-6">
      <SettingsSection
        icon={MapPin}
        title="Location Settings"
        description="Control how your location is shared with others"
      >
        <SettingsItem
          id="location-visibility"
          icon={Eye}
          label="Location Visibility"
          description="Allow others to see your location"
          checked={settings?.locationVisible ?? true}
          onCheckedChange={(checked) => onSettingToggle("locationVisible", checked)}
          disabled={isUpdating}
          testId="switch-location-visibility"
        />

        <Separator />

        <SettingsItem
          id="distance-campus"
          icon={MapPin}
          label="Show Distance from Campus"
          description="Display your distance from campus to buyers"
          checked={settings?.showDistanceFromCampus ?? true}
          onCheckedChange={(checked) => onSettingToggle("showDistanceFromCampus", checked)}
          disabled={isUpdating}
          testId="switch-distance-campus"
        />

        <Separator />

        <div>
          <Label className="flex items-center gap-2 mb-2">
            <MapPin className="h-4 w-4" />
            Current Location
          </Label>
          {settings?.latitude && settings?.longitude ? (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <Check className="h-4 w-4 text-green-500" />
              <span className="text-sm" data-testid="text-current-location">
                Location set: {Number(settings.latitude).toFixed(4)}, {Number(settings.longitude).toFixed(4)}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
              <X className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground" data-testid="text-no-location">
                Location not set
              </span>
            </div>
          )}
          <Button
            onClick={handleGetLocation}
            disabled={isGettingLocation || isUpdatingLocation}
            className="mt-3 w-full"
            data-testid="button-update-location"
          >
            {isGettingLocation ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <MapPin className="h-4 w-4 mr-2" />
            )}
            Update My Location
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Your location helps buyers see how close you are and estimate delivery times.
          </p>
        </div>
      </SettingsSection>
    </TabsContent>
  );
}
