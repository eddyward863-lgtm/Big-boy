import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SupportTicket } from "@shared/schema";
import type { TicketFormData } from "../types";

export function useTickets() {
  const { data: tickets = [], isLoading: ticketsLoading } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support"],
  });

  return { tickets, ticketsLoading };
}

export function useCreateTicket(
  onSuccess?: () => void,
  onError?: (error: Error) => void
) {
  const { toast } = useToast();

  const createTicketMutation = useMutation({
    mutationFn: async ({ data, attachments }: { data: TicketFormData; attachments: string[] }) => {
      const response = await apiRequest("POST", "/api/support", {
        ...data,
        attachments,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Ticket Submitted",
        description: "We've received your support request and will respond soon.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/support"] });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit ticket. Please try again.",
        variant: "destructive",
      });
      onError?.(error);
    },
  });

  return createTicketMutation;
}
