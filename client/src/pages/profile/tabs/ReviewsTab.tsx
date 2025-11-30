import { ReviewsList } from "../components/ReviewsList";

interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: Date | string;
  reviewer?: {
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface ReviewsTabProps {
  reviews: Review[] | undefined;
  isLoading: boolean;
}

export function ReviewsTab({ reviews, isLoading }: ReviewsTabProps) {
  return <ReviewsList reviews={reviews} isLoading={isLoading} />;
}
