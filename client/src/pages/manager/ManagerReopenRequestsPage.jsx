import { useFormik } from "formik";
import { RotateCcw, X } from "lucide-react";
import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import ConfirmDialog from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import FormField from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import Spinner from "@/components/common/Spinner";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MANAGER_MESSAGES,
  MANAGER_REOPEN_MESSAGES,
  MANAGER_REOPEN_PAGE_LIMIT,
  managerReviewPath,
  PAGE_TITLES,
  REOPEN_STATUS,
  REOPEN_STATUS_CHIPS,
} from "@/constants";
import { useAuth } from "@/context/auth/useAuth";
import { useApiData } from "@/hooks/useApiData";
import { approveReopenSchema } from "@/schemas/reopen.schema";
import { decideReopenRequest, listReopenRequests } from "@/services/reopen.service";
import { getErrorMessage } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";

const SELECT_CLASS = "h-12 w-full rounded-band border border-input bg-card px-3.5 text-[15px]";

const STATUS_OPTIONS = [
  { value: REOPEN_STATUS.PENDING, label: REOPEN_STATUS_CHIPS[REOPEN_STATUS.PENDING].label },
  { value: REOPEN_STATUS.APPROVED, label: REOPEN_STATUS_CHIPS[REOPEN_STATUS.APPROVED].label },
  { value: REOPEN_STATUS.REJECTED, label: REOPEN_STATUS_CHIPS[REOPEN_STATUS.REJECTED].label },
  { value: "", label: MANAGER_REOPEN_MESSAGES.STATUS_ALL },
];

const loadRequests = ({ status, page }) => {
  return listReopenRequests({ status, page, limit: MANAGER_REOPEN_PAGE_LIMIT });
};

const formatDateOrDash = (date) => {
  if (!date) {
    return MANAGER_MESSAGES.NO_VALUE;
  }

  return formatShortDate(date);
};

const ApproveDialog = ({ request, onClose, onApproved }) => {
  const handleApprove = async ({ newDeadline }) => {
    try {
      await decideReopenRequest(request.id, { decision: REOPEN_STATUS.APPROVED, newDeadline });
      toast.success(MANAGER_REOPEN_MESSAGES.APPROVED);
      onApproved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { newDeadline: "" },
    validationSchema: approveReopenSchema,
    onSubmit: handleApprove,
  });

  return (
    <Dialog open onOpenChange={formik.isSubmitting ? undefined : onClose}>
      <DialogContent className="rounded-card sm:max-w-md">
        <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="text-lg">{MANAGER_REOPEN_MESSAGES.APPROVE_TITLE}</DialogTitle>
            <DialogDescription>{MANAGER_REOPEN_MESSAGES.APPROVE_DESCRIPTION(request.employee.fullName)}</DialogDescription>
          </DialogHeader>

          <FormField
            id="newDeadline"
            name="newDeadline"
            type="date"
            label={MANAGER_REOPEN_MESSAGES.NEW_DEADLINE}
            value={formik.values.newDeadline}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.newDeadline && formik.errors.newDeadline}
            disabled={formik.isSubmitting}
          />

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={formik.isSubmitting}
              className="h-10 rounded-band"
            >
              {MANAGER_MESSAGES.CANCEL}
            </Button>
            <Button type="submit" disabled={formik.isSubmitting} className="h-10 rounded-band">
              {formik.isSubmitting && <Spinner className="size-4" />}
              {formik.isSubmitting ? MANAGER_REOPEN_MESSAGES.APPROVING : MANAGER_REOPEN_MESSAGES.APPROVE}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const RequestRow = ({ request, onApprove, onReject }) => {
  const chip = REOPEN_STATUS_CHIPS[request.status];
  const isPending = request.status === REOPEN_STATUS.PENDING;

  return (
    <tr className="border-t align-top">
      <td className="py-3 pr-4">
        <Link to={managerReviewPath(request.reviewId)} className="font-medium text-primary hover:underline">
          {request.employee.fullName}
        </Link>
      </td>
      <td className="py-3 pr-4">{request.reason}</td>
      <td className="py-3 pr-4 whitespace-nowrap">{formatShortDate(request.createdAt)}</td>
      <td className="py-3 pr-4">
        <StatusChip tone={chip.tone} icon={chip.icon}>
          {chip.label}
        </StatusChip>
      </td>
      <td className="py-3 pr-4 whitespace-nowrap">{formatDateOrDash(request.newDeadline)}</td>
      <td className="py-3 pr-4 whitespace-nowrap">{formatDateOrDash(request.decidedAt)}</td>
      <td className="py-3">
        {isPending && (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => onApprove(request)}>
              {MANAGER_REOPEN_MESSAGES.APPROVE}
            </Button>
            <Button variant="outline" size="sm" onClick={() => onReject(request)}>
              {MANAGER_REOPEN_MESSAGES.REJECT}
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
};

const ManagerReopenRequestsPage = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState(REOPEN_STATUS.PENDING);
  const [page, setPage] = useState(1);
  const [approvingRequest, setApprovingRequest] = useState(null);
  const [rejectingRequest, setRejectingRequest] = useState(null);
  const [isRejecting, setIsRejecting] = useState(false);

  const loadPage = useCallback(() => loadRequests({ status, page }), [status, page]);
  const { data, error, isLoading, reload } = useApiData(loadPage);

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleApproved = () => {
    setApprovingRequest(null);
    reload();
  };

  const handleReject = async () => {
    setIsRejecting(true);

    try {
      await decideReopenRequest(rejectingRequest.id, { decision: REOPEN_STATUS.REJECTED });
      toast.success(MANAGER_REOPEN_MESSAGES.REJECTED);
      setRejectingRequest(null);
      reload();
    } catch (rejectError) {
      toast.error(getErrorMessage(rejectError));
    } finally {
      setIsRejecting(false);
    }
  };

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

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    const requests = data.items.filter((request) => request.employee.id !== user.id);

    if (requests.length === 0) {
      return (
        <StateMessage
          icon={RotateCcw}
          title={MANAGER_REOPEN_MESSAGES.EMPTY_TITLE}
          description={MANAGER_REOPEN_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    const totalPages = Math.max(1, Math.ceil(data.total / data.limit));

    return (
      <SectionCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>
                <th className="pb-3 font-medium">{MANAGER_MESSAGES.EMPLOYEE_COLUMN}</th>
                <th className="pb-3 font-medium">{MANAGER_REOPEN_MESSAGES.REASON_COLUMN}</th>
                <th className="pb-3 font-medium">{MANAGER_REOPEN_MESSAGES.REQUESTED_COLUMN}</th>
                <th className="pb-3 font-medium">{MANAGER_MESSAGES.STATUS_COLUMN}</th>
                <th className="pb-3 font-medium">{MANAGER_REOPEN_MESSAGES.NEW_DEADLINE}</th>
                <th className="pb-3 font-medium">{MANAGER_REOPEN_MESSAGES.DECIDED_COLUMN}</th>
                <th className="pb-3 font-medium">
                  <span className="sr-only">{MANAGER_MESSAGES.ACTIONS_COLUMN}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => (
                <RequestRow
                  key={request.id}
                  request={request}
                  onApprove={setApprovingRequest}
                  onReject={setRejectingRequest}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">{MANAGER_REOPEN_MESSAGES.PAGE_OF(data.page, totalPages)}</p>
          <div className="flex gap-2">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-band">
              {MANAGER_REOPEN_MESSAGES.PREVIOUS}
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-band"
            >
              {MANAGER_REOPEN_MESSAGES.NEXT}
            </Button>
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REOPEN_REQUESTS} description={MANAGER_REOPEN_MESSAGES.DESCRIPTION} />

      <div className="mt-8 max-w-xs">
        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          aria-label={MANAGER_REOPEN_MESSAGES.STATUS_FILTER}
          className={SELECT_CLASS}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.label} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">{renderBody()}</div>

      {approvingRequest && (
        <ApproveDialog
          request={approvingRequest}
          onClose={() => setApprovingRequest(null)}
          onApproved={handleApproved}
        />
      )}

      <ConfirmDialog
        open={Boolean(rejectingRequest)}
        onOpenChange={() => setRejectingRequest(null)}
        icon={X}
        tone="red"
        title={MANAGER_REOPEN_MESSAGES.REJECT_TITLE}
        description={rejectingRequest ? MANAGER_REOPEN_MESSAGES.REJECT_TEXT(rejectingRequest.employee.fullName) : ""}
        confirmLabel={MANAGER_REOPEN_MESSAGES.REJECT}
        busyLabel={MANAGER_REOPEN_MESSAGES.REJECTING}
        cancelLabel={MANAGER_MESSAGES.CANCEL}
        isBusy={isRejecting}
        onConfirm={handleReject}
      />
    </div>
  );
};

export default ManagerReopenRequestsPage;
