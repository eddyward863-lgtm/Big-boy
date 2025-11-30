import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TabsContent } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Users,
  Shield,
  BadgeCheck,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DangerZone } from "../components/index";
import { GENDER_OPTIONS } from "../constants";
import type { UserSettings } from "../types";

interface AccountTabProps {
  user: any;
  isVerified: boolean;
  settings: UserSettings | undefined;
  onDeleteClick: () => void;
  onCancelDeletion: () => void;
  isCancellingDeletion: boolean;
}

export function AccountTab({
  user,
  isVerified,
  settings,
  onDeleteClick,
  onCancelDeletion,
  isCancellingDeletion,
}: AccountTabProps) {
  const { toast } = useToast();

  const handleGenderChange = async (value: string) => {
    try {
      await apiRequest("PUT", `/api/users/${user.id}`, { gender: value || null });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Gender updated" });
    } catch (error) {
      toast({ title: "Failed to update gender", variant: "destructive" });
    }
  };

  return (
    <TabsContent value="account" className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Account Information
          </CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-md">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <Label>Email</Label>
                <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                  {user.email || "Not set"}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-md">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <Label>Phone</Label>
                <p className="text-sm text-muted-foreground" data-testid="text-user-phone">
                  {user.phoneNumber || "Not set"}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-md">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <Label>Member Since</Label>
                <p className="text-sm text-muted-foreground" data-testid="text-member-since">
                  {user.createdAt 
                    ? format(new Date(user.createdAt), "MMMM d, yyyy")
                    : "Unknown"
                  }
                </p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-md">
                <Users className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <Label htmlFor="gender">Gender</Label>
                <p className="text-sm text-muted-foreground">
                  Optional - used for personalized experience
                </p>
              </div>
            </div>
            <Select
              value={(user as any).gender || ""}
              onValueChange={handleGenderChange}
            >
              <SelectTrigger className="w-[180px]" data-testid="select-gender">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                {GENDER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className={isVerified ? "border-green-500/50" : "border-yellow-500/50"}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className={`h-5 w-5 ${isVerified ? "text-green-500" : "text-yellow-500"}`} />
            KYC Verification
          </CardTitle>
          <CardDescription>
            {isVerified 
              ? "Your identity has been verified" 
              : "Verify your identity to unlock seller features"
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isVerified ? (
            <div className="flex items-center gap-3 p-4 bg-green-500/10 rounded-md border border-green-500/20">
              <BadgeCheck className="h-6 w-6 text-green-500" />
              <div>
                <p className="font-medium text-green-600 dark:text-green-400" data-testid="text-verification-status">
                  Verified Seller
                </p>
                <p className="text-sm text-muted-foreground">
                  You can list products and create ads on the marketplace
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Alert className="border-yellow-500/50 bg-yellow-500/10">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <AlertTitle className="text-yellow-600 dark:text-yellow-400">Verification Required</AlertTitle>
                <AlertDescription>
                  Complete identity verification to list products for sale on the marketplace. 
                  This helps build trust and prevents scams.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-2">
                <h4 className="font-medium">Benefits of verification:</h4>
                <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Green verified badge on your profile</li>
                  <li>Ability to list and sell products</li>
                  <li>Higher trust from buyers</li>
                  <li>Access to all seller features</li>
                </ul>
              </div>
              
              <Link href="/kyc">
                <Button className="w-full" data-testid="button-verify-kyc">
                  <Shield className="mr-2 h-4 w-4" />
                  Get Verified Now
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      <DangerZone
        settings={settings}
        onDeleteClick={onDeleteClick}
        onCancelDeletion={onCancelDeletion}
        isCancellingDeletion={isCancellingDeletion}
      />
    </TabsContent>
  );
}
