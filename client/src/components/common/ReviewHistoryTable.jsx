import { Link } from "react-router-dom";

import StatusChip from "@/components/common/StatusChip";
import { HISTORY_MESSAGES, RATING_LABELS, REVIEW_STATUS_CHIPS, SCORE_VALUES } from "@/constants";
import { formatShortDate } from "@/utils/date.util";

const MAX_SCORE = SCORE_VALUES.at(-1);

const getRatingText = (rating) => {
  if (!rating) {
    return HISTORY_MESSAGES.NOT_RATED;
  }

  return HISTORY_MESSAGES.RATING_VALUE(rating, MAX_SCORE, RATING_LABELS[rating]);
};

const CycleName = ({ review, getReviewLink }) => {
  if (!getReviewLink) {
    return review.cycle.name;
  }

  return (
    <Link to={getReviewLink(review)} className="text-primary hover:underline">
      {review.cycle.name}
    </Link>
  );
};

const ReviewHistoryTable = ({ reviews, getReviewLink }) => {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-3 font-medium">{HISTORY_MESSAGES.CYCLE}</th>
          <th className="pb-3 font-medium">{HISTORY_MESSAGES.DATES}</th>
          <th className="pb-3 font-medium">{HISTORY_MESSAGES.STATUS}</th>
          <th className="pb-3 font-medium">{HISTORY_MESSAGES.RATING}</th>
          <th className="pb-3 font-medium">{HISTORY_MESSAGES.COMMENTS}</th>
        </tr>
      </thead>
      <tbody>
        {reviews.map((review) => {
          const chip = REVIEW_STATUS_CHIPS[review.status];

          return (
            <tr key={review.reviewId} className="border-t align-top">
              <td className="py-3 font-medium text-foreground">
                <CycleName review={review} getReviewLink={getReviewLink} />
              </td>
              <td className="py-3 whitespace-nowrap">
                {formatShortDate(review.cycle.startDate)} – {formatShortDate(review.cycle.endDate)}
              </td>
              <td className="py-3">
                <div className="flex flex-wrap gap-1.5">
                  <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
                  {review.isLate && <StatusChip tone="red">{HISTORY_MESSAGES.LATE}</StatusChip>}
                </div>
              </td>
              <td className="py-3">{getRatingText(review.overallRating)}</td>
              <td className="py-3 text-muted-foreground">{review.managerComments ?? HISTORY_MESSAGES.NO_COMMENTS}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default ReviewHistoryTable;
