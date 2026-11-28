import { CalendarRange } from "lucide-react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import ReopenRequestForm from "@/components/employee/ReopenRequestForm";
import {
  ASSESSMENT_STATE,
  PAGE_TITLES,
  REOPEN_PAGE_MESSAGES,
  REOPEN_STATUS,
  REOPEN_STATUS_CHIPS,
  STATE_MESSAGES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listReopenRequests } from "@/services/reopen.service";
import { getCurrentSelfAssessment } from "@/services/self-assessment.service";
import { isNotFoundError } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";
import { getAssessmentState } from "@/utils/review.util";

const loadReopenPage = async () => {
  const selfAssessment = await getCurrentSelfAssessment();
  const { items: requests } = await listReopenRequests({ reviewId: selfAssessment.reviewId });

  return { selfAssessment, requests };
};

const getDecisionText = (request) => {
  if (request.status === REOPEN_STATUS.APPROVED && request.newDeadline) {
    return REOPEN_PAGE_MESSAGES.APPROVED_UNTIL(formatShortDate(request.newDeadline));
  }

  return request.decidedAt ? formatShortDate(request.decidedAt) : "—";
};

const InfoCard = ({ title, text }) => {
  return (
    <SectionCard>
      <p className="font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
    </SectionCard>
  );
};

const RequestArea = ({ selfAssessment, requests, onSent }) => {
  const pendingRequest = requests.find((request) => request.status === REOPEN_STATUS.PENDING);

  if (pendingRequest) {
    return (
      <InfoCard
        title={REOPEN_PAGE_MESSAGES.PENDING_TITLE}
        text={REOPEN_PAGE_MESSAGES.PENDING_TEXT(formatShortDate(pendingRequest.createdAt))}
      />
    );
  }

  if (getAssessmentState(selfAssessment) === ASSESSMENT_STATE.IN_PROGRESS) {
    return <InfoCard title={REOPEN_PAGE_MESSAGES.OPEN_TITLE} text={REOPEN_PAGE_MESSAGES.OPEN_TEXT} />;
  }

  return <ReopenRequestForm reviewId={selfAssessment.reviewId} onSent={onSent} />;
};

const RequestsTable = ({ requests }) => {
  if (requests.length === 0) {
    return <p className="text-sm text-muted-foreground">{REOPEN_PAGE_MESSAGES.HISTORY_EMPTY}</p>;
  }

  return (
    <table className="w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-3 font-medium">{REOPEN_PAGE_MESSAGES.REQUESTED}</th>
          <th className="pb-3 font-medium">{REOPEN_PAGE_MESSAGES.REASON}</th>
          <th className="pb-3 font-medium">{REOPEN_PAGE_MESSAGES.STATUS}</th>
          <th className="pb-3 font-medium">{REOPEN_PAGE_MESSAGES.DECISION}</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => {
          const chip = REOPEN_STATUS_CHIPS[request.status];

          return (
            <tr key={request.id} className="border-t align-top">
              <td className="py-3 whitespace-nowrap">{formatShortDate(request.createdAt)}</td>
              <td className="py-3 pr-4 text-foreground">{request.reason}</td>
              <td className="py-3">
                <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
              </td>
              <td className="py-3 whitespace-nowrap">{getDecisionText(request)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const EmployeeReopenRequestsPage = () => {
  const { data, error, isLoading, reload } = useApiData(loadReopenPage);

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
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
        <RequestArea selfAssessment={data.selfAssessment} requests={data.requests} onSent={reload} />
        <SectionCard title={REOPEN_PAGE_MESSAGES.HISTORY_TITLE}>
          <RequestsTable requests={data.requests} />
        </SectionCard>
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REOPEN_REQUESTS} description={REOPEN_PAGE_MESSAGES.DESCRIPTION} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default EmployeeReopenRequestsPage;
