import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Settings, AtSign, Music, Clock, Calendar } from "lucide-react";
import { SiInstagram } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateUserProfileSchema } from "@shared/schema";
import type { UpdateProfileData } from "../types";

interface EditProfileFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultValues: UpdateProfileData;
  usernameInput: string;
  setUsernameInput: (value: string) => void;
  currentUsername: string | undefined;
  isUpdatingUsername: boolean;
  isUpdatingProfile: boolean;
  onUpdateUsername: () => void;
  onSubmit: (data: UpdateProfileData) => void;
  usernameCooldown?: {
    isInCooldown: boolean;
    daysRemaining: number;
    lastChangeDate: Date | null;
  };
}

export function EditProfileForm({
  isOpen,
  onOpenChange,
  defaultValues,
  usernameInput,
  setUsernameInput,
  currentUsername,
  isUpdatingUsername,
  isUpdatingProfile,
  onUpdateUsername,
  onSubmit,
  usernameCooldown,
}: EditProfileFormProps) {
  const form = useForm<UpdateProfileData>({
    resolver: zodResolver(updateUserProfileSchema),
    defaultValues,
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(defaultValues);
    }
  }, [isOpen, defaultValues, form]);

  const isUsernameDisabled = usernameCooldown?.isInCooldown ?? false;

  const formatLastChangeDate = (date: Date | null) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-lg max-h-[90vh] overflow-y-auto"
        data-testid="dialog-edit-profile"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Edit Profile
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              {isUsernameDisabled && usernameCooldown && (
                <Alert className="mb-2 bg-muted/50 border-muted-foreground/20">
                  <Clock className="h-4 w-4" />
                  <AlertDescription className="flex flex-col gap-1">
                    <span className="font-medium" data-testid="text-username-cooldown">
                      Username change available in {usernameCooldown.daysRemaining} day{usernameCooldown.daysRemaining > 1 ? 's' : ''}
                    </span>
                    {usernameCooldown.lastChangeDate && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1" data-testid="text-last-username-change">
                        <Calendar className="h-3 w-3" />
                        Last changed: {formatLastChangeDate(usernameCooldown.lastChangeDate)}
                      </span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    placeholder="username"
                    className="pl-9"
                    maxLength={20}
                    disabled={isUsernameDisabled}
                    data-testid="input-username"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onUpdateUsername}
                  disabled={isUpdatingUsername || usernameInput === currentUsername || isUsernameDisabled}
                  data-testid="button-update-username"
                >
                  {isUpdatingUsername ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Update"
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                3-20 characters. Letters, numbers, and underscores only.
                {!isUsernameDisabled && " You can change your username once every 30 days."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} data-testid="input-first-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input {...field} value={field.value || ""} data-testid="input-last-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} data-testid="input-phone" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Campus Location</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Hostel A, Block 3"
                      {...field}
                      value={field.value || ""}
                      data-testid="input-location"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about yourself..."
                      rows={4}
                      {...field}
                      value={field.value || ""}
                      data-testid="input-bio"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select
                    value={field.value || ""}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger data-testid="select-gender-profile">
                        <SelectValue placeholder="Select gender (optional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Used for personalized experience. Optional.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="instagramHandle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <SiInstagram className="h-4 w-4" />
                    Instagram
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="@username"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/^@/, '');
                        field.onChange(value);
                      }}
                      data-testid="input-instagram"
                    />
                  </FormControl>
                  <FormDescription>
                    Only letters, numbers, underscores, and periods allowed.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tiktokHandle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Music className="h-4 w-4" />
                    TikTok
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="@username"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/^@/, '');
                        field.onChange(value);
                      }}
                      data-testid="input-tiktok"
                    />
                  </FormControl>
                  <FormDescription>
                    Only letters, numbers, underscores, and periods allowed.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isUpdatingProfile}
                className="flex-1"
                data-testid="button-save-profile"
              >
                {isUpdatingProfile ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
