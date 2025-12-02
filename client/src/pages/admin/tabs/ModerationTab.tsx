import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  MessageSquare, 
  ShoppingBag, 
  User as UserIcon, 
  FileText,
  Shield,
  Ban,
  AlertOctagon,
  Clock
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";

interface Report {
  id: string;
  reporterId: string;
  reportType: "product" | "user" | "message" | "post" | "comment";
  targetId: string;
  productId?: string;
  reportedUserId?: string;
  reason: string;
  description?: string;
  evidence?: string[];
  status: "pending" | "reviewing" | "action_taken" | "dismissed";
  reviewedBy?: string;
  reviewNotes?: string;
  actionTaken?: string;
  reviewedAt?: string;
  createdAt: string;
  reporter?: {
    id: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
  reportedUser?: {
    id: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    email: string;
    profileImageUrl?: string;
  };
  targetContent?: {
    title?: string;
    content?: string;
    images?: string[];
  };
}

interface ModerationAction {
  reportId: string;
  action: "approve" | "dismiss" | "warn" | "ban" | "remove";
  notes?: string;
}

const REPORT_TYPE_ICONS = {
  post: MessageSquare,
  product: ShoppingBag,
  user: UserIcon,
  comment: FileText,
  message: MessageSquare,
};

const STATUS_VARIANTS = {
  pending: "secondary",
  reviewing: "outline",
  action_taken: "default",
  dismissed: "destructive",
} as const;

function ModerationCard({ 
  report, 
  onAction,
  isPending
}: { 
  report: Report; 
  onAction: (action: ModerationAction) => void;
  isPending: boolean;
}) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState<"approve" | "dismiss" | "warn" | "ban" | "remove" | null>(null);
  const [actionNotes, setActionNotes] = useState("");

  const Icon = REPORT_TYPE_ICONS[report.reportType] || AlertTriangle;
  
  const handleActionClick = (action: "approve" | "dismiss" | "warn" | "ban" | "remove") => {
    setSelectedAction(action);
    setShowConfirmDialog(true);
  };

  const confirmAction = () => {
    if (selectedAction) {
      onAction({ 
        reportId: report.id, 
        action: selectedAction,
        notes: actionNotes || undefined
      });
      setShowConfirmDialog(false);
      setActionNotes("");
      setSelectedAction(null);
    }
  };

  const getActionTitle = () => {
    switch (selectedAction) {
      case "approve": return "Approve Content";
      case "dismiss": return "Dismiss Report";
      case "warn": return "Warn User";
      case "ban": return "Ban User";
      case "remove": return "Remove Content";
      default: return "Confirm Action";
    }
  };

  const getActionDescription = () => {
    switch (selectedAction) {
      case "approve": return "This will dismiss the report and mark the content as approved.";
      case "dismiss": return "This will dismiss the report without taking any action.";
      case "warn": return "This will send a warning to the reported user.";
      case "ban": return "This will ban the reported user from the platform.";
      case "remove": return "This will remove the reported content from the platform.";
      default: return "";
    }
  };

  return (
    <>
      <Card data-testid={`card-moderation-${report.id}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Icon className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-base capitalize">
                {report.reportType} Report
              </CardTitle>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={STATUS_VARIANTS[report.status]}>
                {report.status.replace("_", " ")}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Clock className="h-3 w-3" />
                {new Date(report.createdAt).toLocaleDateString()}
              </Badge>
            </div>
          </div>
          <CardDescription className="mt-2">
            <span className="font-medium">Reason:</span> {report.reason}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {report.description && (
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm text-muted-foreground">{report.description}</p>
            </div>
          )}
          
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-medium">Reporter</p>
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={report.reporter?.profileImageUrl} />
                  <AvatarFallback>
                    {report.reporter?.firstName?.[0] || report.reporter?.email?.[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium" data-testid={`text-reporter-${report.id}`}>
                    {report.reporter?.firstName || report.reporter?.username || report.reporter?.email || "Unknown"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {report.reporter?.email}
                  </p>
                </div>
              </div>
            </div>

            {report.reportedUser && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Reported User</p>
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={report.reportedUser?.profileImageUrl} />
                    <AvatarFallback>
                      {report.reportedUser?.firstName?.[0] || report.reportedUser?.email?.[0]?.toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium" data-testid={`text-reported-user-${report.id}`}>
                      {report.reportedUser?.firstName || report.reportedUser?.username || report.reportedUser?.email || "Unknown"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {report.reportedUser?.email}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {report.targetContent && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Reported Content</p>
              <div className="rounded-md border p-3">
                {report.targetContent.title && (
                  <p className="font-medium">{report.targetContent.title}</p>
                )}
                {report.targetContent.content && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {report.targetContent.content}
                  </p>
                )}
                {report.targetContent.images && report.targetContent.images.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {report.targetContent.images.slice(0, 3).map((img, idx) => (
                      <img 
                        key={idx} 
                        src={img} 
                        alt={`Evidence ${idx + 1}`}
                        className="h-16 w-16 rounded-md object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {report.evidence && report.evidence.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Evidence</p>
              <div className="flex gap-2 flex-wrap">
                {report.evidence.map((img, idx) => (
                  <img 
                    key={idx} 
                    src={img} 
                    alt={`Evidence ${idx + 1}`}
                    className="h-20 w-20 rounded-md object-cover border"
                  />
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2 pt-4 border-t">
          {report.status === "pending" && (
            <>
              <Button
                size="sm"
                variant="default"
                onClick={() => handleActionClick("approve")}
                disabled={isPending}
                data-testid={`button-approve-${report.id}`}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleActionClick("remove")}
                disabled={isPending}
                data-testid={`button-remove-${report.id}`}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Remove
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleActionClick("warn")}
                disabled={isPending}
                data-testid={`button-warn-${report.id}`}
              >
                <AlertOctagon className="h-4 w-4 mr-1" />
                Warn User
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleActionClick("ban")}
                disabled={isPending}
                data-testid={`button-ban-${report.id}`}
              >
                <Ban className="h-4 w-4 mr-1" />
                Ban User
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleActionClick("dismiss")}
                disabled={isPending}
                data-testid={`button-dismiss-${report.id}`}
              >
                Dismiss
              </Button>
            </>
          )}
          {report.status !== "pending" && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>
                {report.actionTaken 
                  ? `Action: ${report.actionTaken}`
                  : `Status: ${report.status.replace("_", " ")}`
                }
              </span>
            </div>
          )}
        </CardFooter>
      </Card>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{getActionTitle()}</AlertDialogTitle>
            <AlertDialogDescription>
              {getActionDescription()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Add notes (optional)"
              value={actionNotes}
              onChange={(e) => setActionNotes(e.target.value)}
              className="min-h-[80px]"
              data-testid="input-action-notes"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-action">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmAction}
              data-testid="button-confirm-action"
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function ReportsList({ 
  reports, 
  isLoading, 
  onAction,
  isPending
}: { 
  reports: Report[] | undefined; 
  isLoading: boolean;
  onAction: (action: ModerationAction) => void;
  isPending: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    );
  }

  if (!reports || reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">No pending reports</p>
        <p className="text-sm text-muted-foreground">
          All reports have been reviewed
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reports.map((report) => (
        <ModerationCard 
          key={report.id} 
          report={report} 
          onAction={onAction}
          isPending={isPending}
        />
      ))}
    </div>
  );
}

export function ModerationTab() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("all");

  const { data: reports, isLoading } = useQuery<Report[]>({
    queryKey: ["/api/admin/moderation/reports"],
  });

  const moderationMutation = useMutation({
    mutationFn: async (action: ModerationAction) => {
      return await apiRequest("POST", `/api/admin/moderation/reports/${action.reportId}/action`, {
        action: action.action,
        notes: action.notes,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/moderation/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      
      const actionMessages = {
        approve: "Content approved successfully",
        dismiss: "Report dismissed",
        warn: "Warning sent to user",
        ban: "User has been banned",
        remove: "Content removed successfully",
      };
      
      toast({
        title: "Success",
        description: actionMessages[variables.action],
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to perform action",
        variant: "destructive",
      });
    },
  });

  const handleAction = (action: ModerationAction) => {
    moderationMutation.mutate(action);
  };

  const filteredReports = reports?.filter((report) => {
    if (activeTab === "all") return report.status === "pending";
    if (activeTab === "posts") return report.reportType === "post" && report.status === "pending";
    if (activeTab === "products") return report.reportType === "product" && report.status === "pending";
    if (activeTab === "confessions") return report.reportType === "comment" && report.status === "pending";
    if (activeTab === "users") return report.reportType === "user" && report.status === "pending";
    return false;
  });

  const pendingCounts = {
    all: reports?.filter(r => r.status === "pending").length || 0,
    posts: reports?.filter(r => r.reportType === "post" && r.status === "pending").length || 0,
    products: reports?.filter(r => r.reportType === "product" && r.status === "pending").length || 0,
    confessions: reports?.filter(r => r.reportType === "comment" && r.status === "pending").length || 0,
    users: reports?.filter(r => r.reportType === "user" && r.status === "pending").length || 0,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Content Moderation Queue
        </CardTitle>
        <CardDescription>
          Review and take action on reported content, users, products, and confessions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 flex-wrap">
            <TabsTrigger value="all" data-testid="tab-moderation-all">
              All
              {pendingCounts.all > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingCounts.all}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="posts" data-testid="tab-moderation-posts">
              <MessageSquare className="h-4 w-4 mr-1" />
              Posts
              {pendingCounts.posts > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingCounts.posts}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="products" data-testid="tab-moderation-products">
              <ShoppingBag className="h-4 w-4 mr-1" />
              Products
              {pendingCounts.products > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingCounts.products}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="confessions" data-testid="tab-moderation-confessions">
              <FileText className="h-4 w-4 mr-1" />
              Confessions
              {pendingCounts.confessions > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingCounts.confessions}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-moderation-users">
              <UserIcon className="h-4 w-4 mr-1" />
              Users
              {pendingCounts.users > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {pendingCounts.users}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <ReportsList 
              reports={filteredReports} 
              isLoading={isLoading}
              onAction={handleAction}
              isPending={moderationMutation.isPending}
            />
          </TabsContent>
          <TabsContent value="posts">
            <ReportsList 
              reports={filteredReports} 
              isLoading={isLoading}
              onAction={handleAction}
              isPending={moderationMutation.isPending}
            />
          </TabsContent>
          <TabsContent value="products">
            <ReportsList 
              reports={filteredReports} 
              isLoading={isLoading}
              onAction={handleAction}
              isPending={moderationMutation.isPending}
            />
          </TabsContent>
          <TabsContent value="confessions">
            <ReportsList 
              reports={filteredReports} 
              isLoading={isLoading}
              onAction={handleAction}
              isPending={moderationMutation.isPending}
            />
          </TabsContent>
          <TabsContent value="users">
            <ReportsList 
              reports={filteredReports} 
              isLoading={isLoading}
              onAction={handleAction}
              isPending={moderationMutation.isPending}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
