import { Clock, Image } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { getStatusBadgeVariant, getPriorityBadgeVariant, getCategoryIcon } from "../constants";
import type { SupportTicket } from "../types";

interface TicketDetailProps {
  ticket: SupportTicket;
}

export function TicketDetail({ ticket }: TicketDetailProps) {
  const CategoryIcon = getCategoryIcon(ticket.category || "");
  const ticketAttachments = (ticket as any).attachments as string[] | undefined;

  return (
    <Card
      className="overflow-visible"
      data-testid={`card-ticket-${ticket.id}`}
    >
      <CardContent className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <CategoryIcon className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-medium">{ticket.subject}</h4>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={getStatusBadgeVariant(ticket.status || "open")}>
                {ticket.status === "in_progress" ? "In Progress" : 
                 ticket.status ? ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) : "Open"}
              </Badge>
              <Badge variant={getPriorityBadgeVariant(ticket.priority || "medium")}>
                {ticket.priority ? ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1) : "Medium"}
              </Badge>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {ticket.message}
          </p>

          {ticketAttachments && ticketAttachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {ticketAttachments.map((url, index) => (
                <a
                  key={index}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                  data-testid={`ticket-attachment-${ticket.id}-${index}`}
                >
                  <img
                    src={url}
                    alt={`Attachment ${index + 1}`}
                    className="h-16 w-16 object-cover rounded-md border hover:opacity-80 transition-opacity"
                    loading="lazy"
                  />
                </a>
              ))}
            </div>
          )}
          
          {ticket.response && (
            <div className="bg-muted/50 rounded-md p-3 mt-2">
              <p className="text-xs font-medium text-muted-foreground mb-1">Support Response:</p>
              <p className="text-sm">{ticket.response}</p>
            </div>
          )}
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>
              Submitted {ticket.createdAt ? formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true }) : "recently"}
            </span>
            {ticket.category && (
              <>
                <span className="text-muted-foreground/50">|</span>
                <span className="capitalize">{ticket.category}</span>
              </>
            )}
            {ticketAttachments && ticketAttachments.length > 0 && (
              <>
                <span className="text-muted-foreground/50">|</span>
                <span className="flex items-center gap-1">
                  <Image className="h-3 w-3" />
                  {ticketAttachments.length} attachment{ticketAttachments.length > 1 ? 's' : ''}
                </span>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
