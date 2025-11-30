import { Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface ReviewItemProps {
  review: {
    id: number;
    rating: number;
    comment: string;
    createdAt: Date | string;
    reviewer?: {
      firstName?: string;
      lastName?: string;
      profileImageUrl?: string;
    };
  };
}

export function ReviewItem({ review }: ReviewItemProps) {
  const reviewerName = review.reviewer?.firstName 
    ? `${review.reviewer.firstName} ${review.reviewer.lastName || ''}`
    : 'Anonymous';
  
  const initials = review.reviewer?.firstName?.[0] || 'A';

  return (
    <div className="py-4 border-b last:border-b-0">
      <div className="flex items-start gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={review.reviewer?.profileImageUrl} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-sm">{reviewerName}</span>
            <span className="text-xs text-muted-foreground">
              {format(new Date(review.createdAt), 'MMM d, yyyy')}
            </span>
          </div>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3 w-3 ${
                  star <= review.rating
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground'
                }`}
              />
            ))}
          </div>
          {review.comment && (
            <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
          )}
        </div>
      </div>
    </div>
  );
}
