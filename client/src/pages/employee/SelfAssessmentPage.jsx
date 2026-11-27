import { CalendarRange } from "lucide-react";
import { Link } from "react-router-dom";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import EvidenceSection from "@/components/employee/EvidenceSection";
import SelfAssessmentForm from "@/components/employee/SelfAssessmentForm";
import { Button } from "@/components/ui/button";
import {
  ASSESSMENT_STATE,
  ASSESSMENT_STATE_CHIPS,
  PAGE_TITLES,
  ROUTES,
  SELF_ASSESSMENT_MESSAGES,
  STATE_MESSAGES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate, getDaysUntil } from "@/utils/date.util";
import { getAssessmentState } from "@/utils/review.util";

const getLockedText = (selfAssessment, state) => {
  if (state === ASSESSMENT_STATE.SUBMITTED) {
    return SELF_ASSESSMENT_MESSAGES.LOCKED_SUBMITTED(formatShortDate(selfAssessment.submittedAt));
  }

  return SELF_ASSESSMENT_MESSAGES.LOCKED_DEADLINE(formatShortDate(selfAssessment.effectiveDeadline));
};

const getDescription = (selfAssessment, state) => {
  if (!selfAssessment || state !== ASSESSMENT_STATE.IN_PROGRESS) {
    return SELF_ASSESSMENT_MESSAGES.DESCRIPTION;
  }

  const deadline = selfAssessment.effectiveDeadline;
  return SELF_ASSESSMENT_MESSAGES.DEADLINE_LINE(formatShortDate(deadline), getDaysUntil(deadline));
};

const LockedNotice = ({ selfAssessment, state }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border bg-band p-5">
      <p className="text-sm text-foreground">{getLockedText(selfAssessment, state)}</p>
      <Button asChild variant="outline" className="h-10 rounded-band">
        <Link to={ROUTES.EMPLOYEE_REOPEN_REQUESTS}>{SELF_ASSESSMENT_MESSAGES.REQUEST_REOPEN}</Link>
      </Button>
    </div>
  );
};

const SelfAssessmentPage = () => {
  const { data, error, isLoading, reload, setData } = useApiData(getCurrentSelfAssessment);

  const state = data ? getAssessmentState(data) : null;
  const chip = state ? ASSESSMENT_STATE_CHIPS[state] : null;

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56" />
          <Skeleton className="h-72" />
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
      <div className="flex flex-col gap-6">
        {state !== ASSESSMENT_STATE.IN_PROGRESS && <LockedNotice selfAssessment={data} state={state} />}

        <SelfAssessmentForm key={data.status} selfAssessment={data} onSaved={setData} onSubmitted={reload} />

        <EvidenceSection
          reviewId={data.reviewId}
          files={data.evidenceFiles}
          canEdit={data.canEdit}
          onFilesChange={(evidenceFiles) => setData({ ...data, evidenceFiles })}
        />
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title={PAGE_TITLES.SELF_ASSESSMENT}
        meta={chip && <StatusChip tone={chip.tone}>{chip.label}</StatusChip>}
        description={getDescription(data, state)}
      />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default SelfAssessmentPage;
