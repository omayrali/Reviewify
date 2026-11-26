import { CalendarRange, LockKeyhole } from "lucide-react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import AssessmentLockedBanner from "@/components/employee/AssessmentLockedBanner";
import SelfAssessmentForm from "@/components/employee/SelfAssessmentForm";
import { ASSESSMENT_STATE, ASSESSMENT_STATE_CHIPS, DASHBOARD_MESSAGES, PAGE_TITLES, SELF_ASSESSMENT_MESSAGES, STATE_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate, getDaysUntil } from "@/utils/date.util";
import { getAssessmentState } from "@/utils/review.util";

const FormSkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-4">
      <Skeleton className="h-11" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="mt-6 h-44" />
      <Skeleton className="h-44" />
    </div>
  );
};

const getDeadlineLine = (selfAssessment, state) => {
  if (state !== ASSESSMENT_STATE.IN_PROGRESS) {
    return null;
  }

  const daysLeft = getDaysUntil(selfAssessment.effectiveDeadline);
  const dueText = DASHBOARD_MESSAGES.DUE_ON(formatShortDate(selfAssessment.effectiveDeadline));
  const daysText = daysLeft === 0 ? DASHBOARD_MESSAGES.DUE_TODAY : `${daysLeft} ${DASHBOARD_MESSAGES.DAYS_LEFT(daysLeft)}`;

  return `${dueText} · ${daysText}`;
};

const getDescription = (selfAssessment, state) => {
  if (!selfAssessment) {
    return SELF_ASSESSMENT_MESSAGES.DESCRIPTION;
  }

  if (state !== ASSESSMENT_STATE.IN_PROGRESS) {
    return SELF_ASSESSMENT_MESSAGES.LOCKED_DESCRIPTION;
  }

  return getDeadlineLine(selfAssessment, state);
};

const SelfAssessmentPage = () => {
  const { data, error, isLoading, reload, setData } = useApiData(getCurrentSelfAssessment);

  const state = data ? getAssessmentState(data) : null;
  const chip = state ? ASSESSMENT_STATE_CHIPS[state] : null;
  const isLocked = Boolean(state) && state !== ASSESSMENT_STATE.IN_PROGRESS;

  const renderBody = () => {
    if (isLoading) {
      return <FormSkeleton />;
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

    return (
      <>
        {state !== ASSESSMENT_STATE.IN_PROGRESS && (
          <div className="mt-8">
            <AssessmentLockedBanner
              state={state}
              submittedAt={data.submittedAt}
              deadline={data.effectiveDeadline}
            />
          </div>
        )}
        <SelfAssessmentForm
          key={data.status}
          selfAssessment={data}
          state={state}
          onSaved={setData}
          onSubmitted={reload}
        />
      </>
    );
  };

  return (
    <div>
      <PageHeader
        title={PAGE_TITLES.SELF_ASSESSMENT}
        meta={
          chip && (
            <StatusChip tone={chip.tone} icon={isLocked ? LockKeyhole : undefined}>
              {chip.label}
            </StatusChip>
          )
        }
        description={getDescription(data, state)}
      />
      {renderBody()}
    </div>
  );
};

export default SelfAssessmentPage;
