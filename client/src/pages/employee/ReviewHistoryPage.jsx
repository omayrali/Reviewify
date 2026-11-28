import { History, SearchX } from "lucide-react";
import { useCallback, useState } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import ReviewHistorySearch from "@/components/common/ReviewHistorySearch";
import ReviewHistoryTable from "@/components/common/ReviewHistoryTable";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import { HISTORY_MESSAGES, PAGE_TITLES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getEmployeeHistory } from "@/services/history.service";
import { filterReviewsByCycleName } from "@/utils/history.util";

const ReviewHistoryPage = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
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

    const shownReviews = filterReviewsByCycleName(data.reviews, search);

    return (
      <div className="flex flex-col gap-6">
        <ReviewHistorySearch value={search} onChange={setSearch} />

        {shownReviews.length === 0 ? (
          <StateMessage icon={SearchX} title={HISTORY_MESSAGES.NO_MATCH_TITLE} />
        ) : (
          <SectionCard>
            <ReviewHistoryTable reviews={shownReviews} />
          </SectionCard>
        )}
      </div>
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
