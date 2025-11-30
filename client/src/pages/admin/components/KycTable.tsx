import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, ScanFace } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { KycVerificationWithUser } from "../types";

interface KycTableProps {
  pendingKyc: KycVerificationWithUser[] | undefined;
  isLoading: boolean;
  onReview: (kyc: KycVerificationWithUser) => void;
  onImagePreview: (url: string | null) => void;
}

export function KycTable({
  pendingKyc,
  isLoading,
  onReview,
  onImagePreview,
}: KycTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  if (!pendingKyc || pendingKyc.length === 0) {
    return (
      <div className="text-center py-12">
        <ScanFace className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="font-semibold mb-2">No Pending KYC Reviews</h3>
        <p className="text-muted-foreground">All KYC verifications have been processed.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>NIN Name</TableHead>
            <TableHead>Similarity Score</TableHead>
            <TableHead>Images</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pendingKyc.map((kyc) => (
            <TableRow key={kyc.id} data-testid={`row-kyc-${kyc.id}`}>
              <TableCell>
                <div>
                  <p className="font-medium" data-testid={`text-kyc-user-${kyc.id}`}>
                    {kyc.user?.firstName || kyc.user?.email || "Unknown User"}
                    {kyc.user?.lastName ? ` ${kyc.user.lastName}` : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {kyc.user?.email}
                  </p>
                  {kyc.user?.phoneNumber && (
                    <p className="text-xs text-muted-foreground">
                      {kyc.user.phoneNumber}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">
                    {kyc.ninFirstName} {kyc.ninLastName}
                  </p>
                  {kyc.ninDateOfBirth && (
                    <p className="text-xs text-muted-foreground">
                      DOB: {kyc.ninDateOfBirth}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {kyc.similarityScore ? (
                  <Badge 
                    variant={parseFloat(kyc.similarityScore as string) >= 70 ? "default" : "secondary"}
                    className={parseFloat(kyc.similarityScore as string) >= 70 ? "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/30" : "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/30"}
                  >
                    {parseFloat(kyc.similarityScore as string).toFixed(1)}%
                  </Badge>
                ) : (
                  <Badge variant="secondary">N/A</Badge>
                )}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {kyc.selfieUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onImagePreview(kyc.selfieUrl)}
                      data-testid={`button-view-selfie-${kyc.id}`}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Selfie
                    </Button>
                  )}
                  {kyc.ninPhotoUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onImagePreview(kyc.ninPhotoUrl)}
                      data-testid={`button-view-nin-${kyc.id}`}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      NIN
                    </Button>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {kyc.createdAt && formatDistanceToNow(new Date(kyc.createdAt), { addSuffix: true })}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  size="sm"
                  onClick={() => onReview(kyc)}
                  data-testid={`button-review-kyc-${kyc.id}`}
                >
                  Review
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
