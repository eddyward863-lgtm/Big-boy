import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { ScheduledVtuPurchase, NetworkType, ScheduleFrequency } from "../types";

interface CreateScheduleParams {
  serviceType: "data" | "airtime";
  planId?: string;
  network: NetworkType;
  phoneNumber: string;
  amount?: number;
  frequency: ScheduleFrequency;
  dayOfWeek?: number;
  dayOfMonth?: number;
  timeOfDay?: string;
}

export function useScheduledPurchases(enabled: boolean = true) {
  return useQuery<ScheduledVtuPurchase[]>({
    queryKey: ["/api/vtu/scheduled-purchases"],
    enabled,
  });
}

export function useCreateSchedule() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateScheduleParams) => {
      const response = await apiRequest("POST", "/api/vtu/scheduled-purchases", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Schedule Created", description: "Your scheduled purchase has been set up." });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/scheduled-purchases"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create schedule", variant: "destructive" });
    },
  });
}

export function useUpdateScheduleStatus() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "active" | "paused" }) => {
      const response = await apiRequest("PUT", `/api/vtu/scheduled-purchases/${id}`, { status });
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Updated", description: "Schedule status updated." });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/scheduled-purchases"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update schedule", variant: "destructive" });
    },
  });
}

export function useDeleteSchedule() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/vtu/scheduled-purchases/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Deleted", description: "Schedule removed." });
      queryClient.invalidateQueries({ queryKey: ["/api/vtu/scheduled-purchases"] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete schedule", variant: "destructive" });
    },
  });
}
