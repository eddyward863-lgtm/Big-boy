import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Shield, Phone, MapPin, CheckCircle2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useVerification } from "../hooks/useVerification";
import { verificationFormSchema, type VerificationFormData } from "../types";

interface VerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: {
    phoneNumber?: string | null;
    location?: string | null;
    isVerified?: boolean;
  } | null;
}

export function VerificationModal({ open, onOpenChange, user }: VerificationModalProps) {
  const verificationMutation = useVerification(() => {
    onOpenChange(false);
    form.reset();
  });

  const form = useForm<VerificationFormData>({
    resolver: zodResolver(verificationFormSchema),
    defaultValues: {
      phoneNumber: user?.phoneNumber || "",
      location: user?.location || "",
      ninNumber: "",
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        phoneNumber: user.phoneNumber || "",
        location: user.location || "",
        ninNumber: "",
      });
    }
  }, [user, form]);

  const onSubmit = (data: VerificationFormData) => {
    verificationMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Verify Your Account
          </DialogTitle>
          <DialogDescription>
            Complete your verification to get trust badges on your profile. Fill in at least one field below.
          </DialogDescription>
        </DialogHeader>

        {user?.isVerified && (
          <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 rounded-md border border-green-200 dark:border-green-900">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-700 dark:text-green-400">Account Already Verified</p>
              <p className="text-xs text-green-600 dark:text-green-500">
                You can still update your verification details below.
              </p>
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Phone Number
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., +234 801 234 5678"
                      {...field}
                      data-testid="input-verification-phone"
                    />
                  </FormControl>
                  <FormDescription>
                    Your Nigerian phone number for secure communication
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Campus Location
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., EKSU Main Campus, Block A"
                      {...field}
                      data-testid="input-verification-location"
                    />
                  </FormControl>
                  <FormDescription>
                    Your campus area or hostel location
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="ninNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    NIN (National Identification Number)
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="11-digit NIN"
                      maxLength={11}
                      {...field}
                      data-testid="input-verification-nin"
                    />
                  </FormControl>
                  <FormDescription>
                    Optional - for enhanced verification and trust
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.formState.errors.root && (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-verification"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={verificationMutation.isPending}
                data-testid="button-submit-verification"
              >
                {verificationMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Verify Account
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
