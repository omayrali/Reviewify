import { ArrowRight, CalendarRange, Hourglass, PencilLine } from "lucide-react";
import { Link } from "react-router-dom";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import ReopenNotice from "@/components/employee/ReopenNotice";
import ReopenRequestForm from "@/components/employee/ReopenRequestForm";
import ReopenRequestTimeline from "@/components/employee/ReopenRequestTimeline";
import { Button } from "@/components/ui/button";
import { ASSESSMENT_STATE, PAGE_TITLES, REOPEN_PAGE_MESSAGES, REOPEN_STATUS, ROUTES, STATE_MESSAGES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listReopenRequests } from "@/services/reopen.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";
import { getAssessmentState } from "@/utils/review.util";

const loadReopenPage = async () => {
  const selfAssessment = await getCurrentSelfAssessment();
  const requests = await listReopenRequests({ reviewId: selfAssessment.reviewId });

  return { selfAssessment, requests };
};

const ReopenSkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <Skeleton className="h-64 rounded-card" />
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-28 rounded-card" />
    </div>
  );
};

const RequestArea = ({ selfAssessment, requests, onSent }) => {
  const state = getAssessmentState(selfAssessment);
  const pendingRequest = requests.find((request) => request.status === REOPEN_STATUS.PENDING);

  if (pendingRequest) {
    return (
      <ReopenNotice tone="orange" icon={Hourglass} title={REOPEN_PAGE_MESSAGES.PENDING_TITLE}>
        {REOPEN_PAGE_MESSAGES.PENDING_TEXT(formatShortDate(pendingRequest.createdAt))}
      </ReopenNotice>
    );
  }

  if (state === ASSESSMENT_STATE.IN_PROGRESS) {
    return (
      <ReopenNotice
        tone="indigo"
        icon={PencilLine}
        title={REOPEN_PAGE_MESSAGES.OPEN_TITLE}
        action={
          <Button asChild variant="outline" className="h-10 rounded-band bg-card">
            <Link to={ROUTES.EMPLOYEE_SELF_ASSESSMENT}>
              {REOPEN_PAGE_MESSAGES.OPEN_LINK}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      >
        {REOPEN_PAGE_MESSAGES.OPEN_TEXT}
      </ReopenNotice>
    );
  }

  return <ReopenRequestForm selfAssessment={selfAssessment} state={state} onSent={onSent} />;
};

const EmployeeReopenRequestsPage = () => {
  const { data, error, isLoading, reload } = useApiData(loadReopenPage);

  const renderBody = () => {
    if (isLoading) {
      return <ReopenSkeleton />;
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
      <div className="mt-8 flex flex-col gap-10">
        <div className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both animation-duration-500">
          <RequestArea selfAssessment={data.selfAssessment} requests={data.requests} onSent={reload} />
        </div>
        <section className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both delay-100 animation-duration-500">
          <h2 className="mb-5 text-band font-semibold text-muted-foreground uppercase">
            {REOPEN_PAGE_MESSAGES.HISTORY_TITLE}
          </h2>
          <ReopenRequestTimeline requests={data.requests} />
        </section>
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REOPEN_REQUESTS} description={REOPEN_PAGE_MESSAGES.DESCRIPTION} />
      {renderBody()}
    </div>
  );
};

export default EmployeeReopenRequestsPage;
