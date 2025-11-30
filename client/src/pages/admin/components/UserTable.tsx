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
import { Shield, Ban } from "lucide-react";
import type { User } from "@shared/schema";

interface UserTableProps {
  users: User[] | undefined;
  isLoading: boolean;
  currentUserId: string;
  onVerify: (userId: string) => void;
  onBan: (userId: string) => void;
}

export function UserTable({ 
  users, 
  isLoading, 
  currentUserId, 
  onVerify, 
  onBan 
}: UserTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <p className="text-center py-8 text-muted-foreground">No users found</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Trust Score</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>
                <div>
                  <p className="font-medium" data-testid={`text-user-name-${u.id}`}>
                    {u.firstName || u.email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {u.email}
                  </p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{u.role}</Badge>
              </TableCell>
              <TableCell>
                <div className="flex gap-1 flex-wrap">
                  {u.isVerified && (
                    <Badge variant="default" className="gap-1">
                      <Shield className="h-3 w-3" />
                      Verified
                    </Badge>
                  )}
                  {u.isBanned && (
                    <Badge variant="destructive" className="gap-1">
                      <Ban className="h-3 w-3" />
                      Banned
                    </Badge>
                  )}
                </div>
              </TableCell>
              <TableCell>
                {u.trustScore || "5.0"} ({u.totalRatings || 0})
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  {!u.isVerified && (
                    <Button
                      size="sm"
                      onClick={() => onVerify(u.id)}
                      data-testid={`button-verify-${u.id}`}
                    >
                      Verify
                    </Button>
                  )}
                  {!u.isBanned && u.id !== currentUserId && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => onBan(u.id)}
                      data-testid={`button-ban-${u.id}`}
                    >
                      Ban
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
