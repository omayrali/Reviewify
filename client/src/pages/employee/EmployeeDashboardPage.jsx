import { CalendarRange } from "lucide-react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import AssessmentSummaryCard from "@/components/employee/AssessmentSummaryCard";
import DeadlineCard from "@/components/employee/DeadlineCard";
import ReviewStageTracker from "@/components/employee/ReviewStageTracker";
import { DASHBOARD_MESSAGES, STATE_MESSAGES } from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getActiveCycle } from "@/services/cycle.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate, getGreeting } from "@/utils/date.util";
import { getAssessmentState, getReviewStageIndex } from "@/utils/review.util";

const loadDashboard = async () => {
  const [selfAssessment, cycle] = await Promise.all([getCurrentSelfAssessment(), getActiveCycle()]);

  return { selfAssessment, cycle };
};

const DashboardSkeleton = () => {
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <Skeleton className="h-64 rounded-card" />
      <Skeleton className="h-64 rounded-card" />
      <Skeleton className="h-36 rounded-card lg:col-span-2" />
    </div>
  );
};

const DashboardContent = ({ selfAssessment, cycle }) => {
  const state = getAssessmentState(selfAssessment);

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500">
        <AssessmentSummaryCard selfAssessment={selfAssessment} state={state} />
      </div>
      <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-100 animation-duration-500">
        <DeadlineCard
          state={state}
          deadline={selfAssessment.effectiveDeadline}
          cycleStart={cycle.startDate}
          submittedAt={selfAssessment.submittedAt}
        />
      </div>
      <SectionCard
        title={DASHBOARD_MESSAGES.STAGE_TITLE}
        className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-200 animation-duration-500 lg:col-span-2"
      >
        <ReviewStageTracker currentIndex={getReviewStageIndex(selfAssessment)} />
      </SectionCard>
    </div>
  );
};

const EmployeeDashboardPage = () => {
  const { user } = useAuth();
  const { data, error, isLoading, reload } = useApiData(loadDashboard);

  const firstName = user.fullName.split(" ").at(0);
  const cycleLine = data
    ? `${data.cycle.name} · ${DASHBOARD_MESSAGES.CYCLE_DATES(formatShortDate(data.cycle.startDate), formatShortDate(data.cycle.endDate))}`
    : null;

  const renderBody = () => {
    if (isLoading) {
      return <DashboardSkeleton />;
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          className="mt-8"
          icon={CalendarRange}
          title={STATE_MESSAGES.NO_ACTIVE_REVIEW_TITLE}
          description={STATE_MESSAGES.NO_ACTIVE_REVIEW_TEXT}
        />
      );
    }

    if (error) {
      return (
        <div className="mt-8">
          <ErrorState error={error} onRetry={reload} />
        </div>
      );
    }

    return <DashboardContent selfAssessment={data.selfAssessment} cycle={data.cycle} />;
  };

  return (
    <div>
      <PageHeader
        title={DASHBOARD_MESSAGES.GREETING(getGreeting(), firstName)}
        description={cycleLine}
      />
      {renderBody()}
    </div>
  );
};

export default EmployeeDashboardPage;
