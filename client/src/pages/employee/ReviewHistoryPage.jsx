import { History } from "lucide-react";
import { useCallback } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import HistoryCycleCard from "@/components/employee/HistoryCycleCard";
import HistorySummary from "@/components/employee/HistorySummary";
import { HISTORY_MESSAGES, PAGE_TITLES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getEmployeeHistory } from "@/services/history.service";

const HistorySkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
        <Skeleton className="h-20 rounded-card" />
      </div>
      <Skeleton className="h-44 rounded-card" />
      <Skeleton className="h-44 rounded-card" />
    </div>
  );
};

const ReviewHistoryPage = () => {
  const { user } = useAuth();
  const loadHistory = useCallback(() => getEmployeeHistory(user.id), [user.id]);
  const { data, error, isLoading, reload } = useApiData(loadHistory);

  const renderBody = () => {
    if (isLoading) {
      return <HistorySkeleton />;
    }

    if (error) {
      return (
        <div className="mt-8">
          <ErrorState error={error} onRetry={reload} />
        </div>
      );
    }

    if (data.reviews.length === 0) {
      return (
        <StateMessage
          className="mt-8"
          icon={History}
          title={HISTORY_MESSAGES.EMPTY_TITLE}
          description={HISTORY_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    return (
      <div className="mt-8 flex flex-col gap-6">
        <HistorySummary reviews={data.reviews} />
        {data.reviews.map((review, index) => (
          <div
            key={review.reviewId}
            className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <HistoryCycleCard review={review} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REVIEW_HISTORY} description={HISTORY_MESSAGES.DESCRIPTION} />
      {renderBody()}
    </div>
  );
};

export default ReviewHistoryPage;
