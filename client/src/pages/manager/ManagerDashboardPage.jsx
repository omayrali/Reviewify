import { CalendarRange } from "lucide-react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import ManagerHero from "@/components/manager/ManagerHero";
import PendingReviewsCard from "@/components/manager/PendingReviewsCard";
import TeamProgressCard from "@/components/manager/TeamProgressCard";
import { DASHBOARD_MESSAGES, STATE_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getActiveCycle } from "@/services/cycle.service";
import { getCompletionReport, getPendingReviews } from "@/services/review-reporting.service";
import { isNotFoundError } from "@/utils/api.util";
import { getGreeting } from "@/utils/date.util";

const loadDashboard = async () => {
  const [cycle, pending, completion] = await Promise.all([
    getActiveCycle(),
    getPendingReviews(),
    getCompletionReport(),
  ]);

  return {
    cycle,
    managerReviewDeadline: pending.cycle.managerReviewDeadline,
    items: pending.items,
    team: completion.rows.at(0),
  };
};

const DashboardSkeleton = () => {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-52 rounded-card" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  );
};

const DashboardContent = ({ greeting, cycle, managerReviewDeadline, items, team }) => {
  const lateCount = items.filter((item) => item.isLate).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500">
        <ManagerHero
          greeting={greeting}
          cycle={cycle}
          managerReviewDeadline={managerReviewDeadline}
          pendingCount={items.length}
          lateCount={lateCount}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-100 animation-duration-500">
          <PendingReviewsCard items={items} />
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-200 animation-duration-500">
          <TeamProgressCard team={team} />
        </div>
      </div>
    </div>
  );
};

const ManagerDashboardPage = () => {
  const { user } = useAuth();
  const { data, error, isLoading, reload } = useApiData(loadDashboard);

  const firstName = user.fullName.split(" ").at(0);
  const greeting = DASHBOARD_MESSAGES.GREETING(getGreeting(), firstName);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div>
        <PageHeader title={greeting} />
        <div className="mt-8">
          {isNotFoundError(error) ? (
            <StateMessage
              icon={CalendarRange}
              title={STATE_MESSAGES.NO_ACTIVE_REVIEW_TITLE}
              description={STATE_MESSAGES.NO_ACTIVE_REVIEW_TEXT}
            />
          ) : (
            <ErrorState error={error} onRetry={reload} />
          )}
        </div>
      </div>
    );
  }

  return (
    <DashboardContent
      greeting={greeting}
      cycle={data.cycle}
      managerReviewDeadline={data.managerReviewDeadline}
      items={data.items}
      team={data.team}
    />
  );
};

export default ManagerDashboardPage;