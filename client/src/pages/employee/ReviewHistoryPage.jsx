import { History } from "lucide-react";
import { useCallback } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import ReviewHistoryTable from "@/components/common/ReviewHistoryTable";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import { HISTORY_MESSAGES, PAGE_TITLES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getEmployeeHistory } from "@/services/history.service";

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
        <ReviewHistoryTable reviews={data.reviews} />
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
