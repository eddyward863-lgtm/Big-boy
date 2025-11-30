import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Play, Pause, Trash2, Phone, Signal, Clock, CheckCircle, XCircle } from "lucide-react";
import { ScheduleForm } from "./ScheduleForm";
import { NETWORKS } from "../constants";
import { getFrequencyLabel } from "../utils";
import { useScheduledPurchases, useUpdateScheduleStatus, useDeleteSchedule } from "../hooks";
import { useState } from "react";
import type { NetworkType } from "../types";

export function ScheduleList() {
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const { data: scheduledPurchases, isLoading } = useScheduledPurchases();
  const updateStatusMutation = useUpdateScheduleStatus();
  const deleteMutation = useDeleteSchedule();

  const getNetworkBadge = (networkId: NetworkType | string) => {
    const network = NETWORKS.find((n) => n.id === networkId);
    if (!network) return null;
    return (
      <Badge className={`${network.bgColor} ${network.textColor} border-0`}>
        {network.displayName}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge variant="default" className="bg-green-500">
            <Play className="h-3 w-3 mr-1" />
            Active
          </Badge>
        );
      case "paused":
        return (
          <Badge variant="secondary">
            <Pause className="h-3 w-3 mr-1" />
            Paused
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Scheduled Purchases
            </CardTitle>
            <CardDescription>Automate your data and airtime purchases</CardDescription>
          </div>
          <ScheduleForm open={showScheduleDialog} onOpenChange={setShowScheduleDialog} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : scheduledPurchases && scheduledPurchases.length > 0 ? (
          <div className="space-y-4">
            {scheduledPurchases.map((schedule) => (
              <div
                key={schedule.id}
                className="p-4 rounded-md bg-muted/30 space-y-3"
                data-testid={`schedule-item-${schedule.id}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${NETWORKS.find(n => n.id === schedule.network)?.bgColor || "bg-muted"}`}>
                      {schedule.serviceType === "data" ? (
                        <Signal className={`h-4 w-4 ${NETWORKS.find(n => n.id === schedule.network)?.textColor || "text-muted-foreground"}`} />
                      ) : (
                        <Phone className={`h-4 w-4 ${NETWORKS.find(n => n.id === schedule.network)?.textColor || "text-muted-foreground"}`} />
                      )}
                    </div>
                    <div>
                      <div className="font-medium flex flex-wrap items-center gap-2">
                        {schedule.serviceType === "data" ? "Data" : "Airtime"} - {schedule.phoneNumber}
                        {getNetworkBadge(schedule.network as NetworkType)}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {getFrequencyLabel(schedule)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(schedule.status)}
                    {schedule.amount && (
                      <span className="font-bold">₦{parseFloat(schedule.amount).toLocaleString()}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-muted">
                  {schedule.status === "active" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: schedule.id, status: "paused" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-pause-schedule-${schedule.id}`}
                    >
                      <Pause className="h-3 w-3 mr-1" />
                      Pause
                    </Button>
                  ) : schedule.status === "paused" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatusMutation.mutate({ id: schedule.id, status: "active" })}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-resume-schedule-${schedule.id}`}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Resume
                    </Button>
                  ) : null}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(schedule.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-schedule-${schedule.id}`}
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No scheduled purchases yet.</p>
            <p className="text-sm">Create your first schedule to automate your purchases.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
