import { CalendarRange } from "lucide-react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import AssessmentSummaryCard from "@/components/employee/AssessmentSummaryCard";
import DeadlineCard from "@/components/employee/DeadlineCard";
import EmployeeHero from "@/components/employee/EmployeeHero";
import { DASHBOARD_MESSAGES, STATE_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getActiveCycle } from "@/services/cycle.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { getGreeting } from "@/utils/date.util";
import { getAssessmentState, getReviewStageIndex } from "@/utils/review.util";

const loadDashboard = async () => {
  const [selfAssessment, cycle] = await Promise.all([getCurrentSelfAssessment(), getActiveCycle()]);

  return { selfAssessment, cycle };
};

const DashboardSkeleton = () => {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-52 rounded-card" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Skeleton className="h-60 rounded-card" />
        <Skeleton className="h-60 rounded-card" />
      </div>
    </div>
  );
};

const DashboardContent = ({ greeting, selfAssessment, cycle }) => {
  const state = getAssessmentState(selfAssessment);

  return (
    <div className="flex flex-col gap-6">
      <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500">
        <EmployeeHero
          greeting={greeting}
          cycle={cycle}
          state={state}
          stageIndex={getReviewStageIndex(selfAssessment)}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-100 animation-duration-500">
          <AssessmentSummaryCard selfAssessment={selfAssessment} state={state} />
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-200 animation-duration-500">
          <DeadlineCard
            state={state}
            deadline={selfAssessment.effectiveDeadline}
            cycleStart={cycle.startDate}
            submittedAt={selfAssessment.submittedAt}
          />
        </div>
      </div>
    </div>
  );
};

const EmployeeDashboardPage = () => {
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

  return <DashboardContent greeting={greeting} selfAssessment={data.selfAssessment} cycle={data.cycle} />;
};

export default EmployeeDashboardPage;
