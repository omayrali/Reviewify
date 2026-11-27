import { History } from "lucide-react";
import { useCallback } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import { HISTORY_MESSAGES, PAGE_TITLES, RATING_LABELS, REVIEW_STATUS_CHIPS, SCORE_VALUES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getEmployeeHistory } from "@/services/history.service";
import { formatShortDate } from "@/utils/date.util";

const MAX_SCORE = SCORE_VALUES.at(-1);

const getRatingText = (rating) => {
  if (!rating) {
    return HISTORY_MESSAGES.NOT_RATED;
  }

  return HISTORY_MESSAGES.RATING_VALUE(rating, MAX_SCORE, RATING_LABELS[rating]);
};

const HistoryTable = ({ reviews }) => {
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
              <td className="py-3 font-medium text-foreground">{review.cycle.name}</td>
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

const ReviewHistoryPage = () => {
  const { user } = useAuth();
  const loadHistory = useCallback(() => getEmployeeHistory(user.id), [user.id]);
  const { data, error, isLoading, reload } = useApiData(loadHistory);

  const renderBody = () => {
    if (isLoading) {
      return <Skeleton className="h-48" />;
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (data.reviews.length === 0) {
      return <StateMessage icon={History} title={HISTORY_MESSAGES.EMPTY_TITLE} description={HISTORY_MESSAGES.EMPTY_TEXT} />;
    }

    return (
      <SectionCard>
        <HistoryTable reviews={data.reviews} />
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REVIEW_HISTORY} description={HISTORY_MESSAGES.DESCRIPTION} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default ReviewHistoryPage;
