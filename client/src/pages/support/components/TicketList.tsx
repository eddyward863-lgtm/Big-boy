import { Clock, Ticket } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTickets } from "../hooks/useTickets";
import { TicketDetail } from "./TicketDetail";

interface TicketListProps {
  onCreateTicket: () => void;
}

export function TicketList({ onCreateTicket }: TicketListProps) {
  const { tickets, ticketsLoading } = useTickets();

  return (
    <Card data-testid="card-tickets-list">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5 text-primary" />
          Your Support Tickets
        </CardTitle>
        <CardDescription>
          View and track the status of your support requests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {ticketsLoading ? (
          <div className="flex items-center justify-center py-8">
            <Clock className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-8">
            <Ticket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No tickets yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You haven't submitted any support tickets.
            </p>
            <Button
              variant="outline"
              onClick={onCreateTicket}
              data-testid="button-create-first-ticket"
            >
              Create your first ticket
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <TicketDetail key={ticket.id} ticket={ticket} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
