import { CalendarRange, CircleCheck, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MANAGER_DASHBOARD_MESSAGES, MANAGER_REVIEW_MESSAGES, PAGE_TITLES, STATE_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { getPendingReviews } from "@/services/review-reporting.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";

const loadReviews = () => {
  return getPendingReviews();
};

const getDescription = (data) => {
  if (!data) {
    return undefined;
  }

  return MANAGER_REVIEW_MESSAGES.LIST_DESCRIPTION(data.cycle.name, formatShortDate(data.cycle.managerReviewDeadline));
};

const getSelfText = (selfSubmittedAt) => {
  if (!selfSubmittedAt) {
    return MANAGER_REVIEW_MESSAGES.NOT_SUBMITTED;
  }

  return formatShortDate(selfSubmittedAt);
};

const ReviewRow = ({ item }) => {
  const { reviewId, employee, status, isLate, selfSubmittedAt, goalsSummary } = item;

  return (
    <tr className="border-t">
      <td className="py-3 pr-4">
        <div className="flex items-center gap-2">
          <Link to={`/manager/reviews/${reviewId}`} className="font-medium text-foreground hover:underline">
            {employee.fullName}
          </Link>
          {isLate && <StatusChip tone="red">{MANAGER_REVIEW_MESSAGES.LATE}</StatusChip>}
        </div>
      </td>
      <td className="py-3 pr-4">
        {employee.department ? employee.department.name : MANAGER_REVIEW_MESSAGES.NO_DEPARTMENT}
      </td>
      <td className="py-3 pr-4">{MANAGER_DASHBOARD_MESSAGES.STATUS_LABELS[status]}</td>
      <td className="py-3 pr-4">{getSelfText(selfSubmittedAt)}</td>
      <td className="py-3 pr-4">{MANAGER_REVIEW_MESSAGES.GOALS_ACHIEVED(goalsSummary.achieved, goalsSummary.total)}</td>
      <td className="py-3">
        <div className="flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link to={`/manager/reviews/${reviewId}/goals`}>{MANAGER_REVIEW_MESSAGES.MANAGE_GOALS}</Link>
          </Button>
        </div>
      </td>
    </tr>
  );
};

const ManagerReviewsPage = () => {
  const [search, setSearch] = useState("");
  const { data, error, isLoading, reload } = useApiData(loadReviews);

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          icon={CalendarRange}
          title={STATE_MESSAGES.NO_ACTIVE_REVIEW_TITLE}
          description={STATE_MESSAGES.NO_ACTIVE_REVIEW_TEXT}
        />
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (data.items.length === 0) {
      return (
        <StateMessage
          icon={CircleCheck}
          title={MANAGER_REVIEW_MESSAGES.EMPTY_TITLE}
          description={MANAGER_REVIEW_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    const searchText = search.trim().toLowerCase();
    const items = data.items.filter((item) => item.employee.fullName.toLowerCase().includes(searchText));

    return (
      <div className="flex flex-col gap-6">
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={MANAGER_REVIEW_MESSAGES.SEARCH_PLACEHOLDER}
            aria-label={MANAGER_REVIEW_MESSAGES.SEARCH_LABEL}
            className="h-12 rounded-band border-input bg-card pl-11 text-[15px]"
          />
        </div>

        {items.length === 0 ? (
          <StateMessage
            icon={Search}
            title={MANAGER_REVIEW_MESSAGES.NO_MATCH_TITLE}
            description={MANAGER_REVIEW_MESSAGES.NO_MATCH_TEXT}
          />
        ) : (
          <SectionCard>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.EMPLOYEE_COLUMN}</th>
                    <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.DEPARTMENT_COLUMN}</th>
                    <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.STATUS_COLUMN}</th>
                    <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.SELF_COLUMN}</th>
                    <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.GOALS_COLUMN}</th>
                    <th className="pb-3 font-medium">
                      <span className="sr-only">{MANAGER_REVIEW_MESSAGES.ACTIONS_COLUMN}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <ReviewRow key={item.reviewId} item={item} />
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REVIEWS} description={getDescription(data)} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default ManagerReviewsPage;
