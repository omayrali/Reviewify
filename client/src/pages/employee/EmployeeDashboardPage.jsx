import { CalendarRange } from "lucide-react";
import { Link } from "react-router-dom";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import { Button } from "@/components/ui/button";
import {
  ASSESSMENT_STATE,
  ASSESSMENT_STATE_CHIPS,
  DASHBOARD_MESSAGES,
  REVIEW_STAGES,
  ROUTES,
  STATE_MESSAGES,
} from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { getActiveCycle } from "@/services/cycle.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate, getDaysUntil, getGreeting } from "@/utils/date.util";
import { getAssessmentProgress, getAssessmentState, getReviewStageIndex } from "@/utils/review.util";

const loadDashboard = async () => {
  const [selfAssessment, cycle] = await Promise.all([getCurrentSelfAssessment(), getActiveCycle()]);

  return { selfAssessment, cycle };
};

const getDeadlineText = (selfAssessment, state) => {
  if (state === ASSESSMENT_STATE.SUBMITTED) {
    return DASHBOARD_MESSAGES.SUBMITTED_ON(formatShortDate(selfAssessment.submittedAt));
  }

  if (state === ASSESSMENT_STATE.CLOSED) {
    return DASHBOARD_MESSAGES.CLOSED_ON(formatShortDate(selfAssessment.effectiveDeadline));
  }

  const deadline = selfAssessment.effectiveDeadline;
  return DASHBOARD_MESSAGES.DUE_ON(formatShortDate(deadline), getDaysUntil(deadline));
};

const getButtonLabel = (state, done) => {
  if (state !== ASSESSMENT_STATE.IN_PROGRESS) {
    return DASHBOARD_MESSAGES.VIEW;
  }

  return done === 0 ? DASHBOARD_MESSAGES.START : DASHBOARD_MESSAGES.CONTINUE;
};

const getStageLabel = (index, currentIndex) => {
  if (index < currentIndex) {
    return DASHBOARD_MESSAGES.STAGE_DONE;
  }

  if (index === currentIndex) {
    return DASHBOARD_MESSAGES.STAGE_CURRENT;
  }

  return DASHBOARD_MESSAGES.STAGE_UPCOMING;
};

const AssessmentCard = ({ selfAssessment }) => {
  const state = getAssessmentState(selfAssessment);
  const chip = ASSESSMENT_STATE_CHIPS[state];
  const { done, total } = getAssessmentProgress(selfAssessment);

  return (
    <SectionCard title={DASHBOARD_MESSAGES.ASSESSMENT_TITLE} action={<StatusChip tone={chip.tone}>{chip.label}</StatusChip>}>
      <p className="font-medium text-foreground">{getDeadlineText(selfAssessment, state)}</p>
      <p className="mt-1 text-sm text-muted-foreground">{DASHBOARD_MESSAGES.PROGRESS(done, total)}</p>
      <Button asChild className="mt-5 h-10 rounded-band">
        <Link to={ROUTES.EMPLOYEE_SELF_ASSESSMENT}>{getButtonLabel(state, done)}</Link>
      </Button>
    </SectionCard>
  );
};

const StageCard = ({ selfAssessment }) => {
  const currentIndex = getReviewStageIndex(selfAssessment);

  return (
    <SectionCard title={DASHBOARD_MESSAGES.STAGE_TITLE}>
      <ol className="flex flex-col gap-3">
        {REVIEW_STAGES.map((stage, index) => (
          <li key={stage} className="flex items-center justify-between text-sm">
            <span className={index === currentIndex ? "font-semibold text-foreground" : "text-muted-foreground"}>
              {index + 1}. {stage}
            </span>
            <span className="text-muted-foreground">{getStageLabel(index, currentIndex)}</span>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
};

const EmployeeDashboardPage = () => {
  const { user } = useAuth();
  const { data, error, isLoading, reload } = useApiData(loadDashboard);

  const firstName = user.fullName.split(" ").at(0);
  const title = DASHBOARD_MESSAGES.GREETING(getGreeting(), firstName);

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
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

    return (
      <div className="grid gap-6 md:grid-cols-2">
        <AssessmentCard selfAssessment={data.selfAssessment} />
        <StageCard selfAssessment={data.selfAssessment} />
      </div>
    );
  };

  const description = data
    ? DASHBOARD_MESSAGES.CYCLE_LINE(data.cycle.name, formatShortDate(data.cycle.startDate), formatShortDate(data.cycle.endDate))
    : null;

  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default EmployeeDashboardPage;
