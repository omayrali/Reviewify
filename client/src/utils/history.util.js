import { REVIEW_STATUS } from "@/constants";

import { getDaysUntil } from "./date.util";

export const getCompletedRatings = (reviews) => {
  return reviews
    .filter((review) => review.status === REVIEW_STATUS.COMPLETED && review.overallRating)
    .map((review) => review.overallRating)
    .reverse();
};

export const getHistorySummary = (reviews) => {
  const ratings = getCompletedRatings(reviews);
  const total = ratings.reduce((sum, rating) => sum + rating, 0);

  return {
    reviewCount: reviews.length,
    completedCount: ratings.length,
    averageRating: ratings.length ? total / ratings.length : null,
    ratings,
  };
};

export const isCurrentCycle = (cycle) => {
  return getDaysUntil(cycle.endDate) >= 0 && getDaysUntil(cycle.startDate) <= 0;
};
