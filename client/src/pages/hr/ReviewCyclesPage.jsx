import { useFormik } from "formik";
import {
  CalendarPlus,
  CalendarRange,
  Eye,
  ListChecks,
  Lock,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { useCallback, useState } from "react";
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
  CRITERION_NAME_MAX_LENGTH,
  CRITERION_UI,
  CYCLE_NAME_MAX_LENGTH,
  CYCLE_STATUS,
  CYCLE_STATUS_LABELS,
  CYCLE_STATUS_TONES,
  CYCLE_UI,
  HR_DROPDOWN_LIMIT,
  HR_PAGE_LIMIT,
  PAGE_TITLES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { criterionSchema } from "@/schemas/criterion.schema";
import { cycleSchema, extendDeadlinesSchema } from "@/schemas/cycle.schema";
import {
  createCriterion,
  deleteCriterion,
  listCriteria,
  updateCriterion,
} from "@/services/criterion.service";
import {
  activateCycle,
  closeCycle,
  createCycle,
  deleteCycle,
  extendDeadlines,
  getCycle,
  listCycles,
  updateCycle,
} from "@/services/cycle.service";
import { listDepartments } from "@/services/department.service";
import { getErrorMessage } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";

const SELECT_CLASS =
  "h-12 w-full rounded-band border border-input bg-card px-3.5 text-[15px]";

const EMPTY_FORM = {
  name: "",
  startDate: "",
  endDate: "",
  selfAssessmentDeadline: "",
  managerReviewDeadline: "",
  departmentIds: [],
  criterionIds: [],
};

const loadCycles = (status, page) => {
  return listCycles({ status, page, limit: HR_PAGE_LIMIT });
};

const loadOptions = async () => {
  const departments = await listDepartments({
    page: 1,
    limit: HR_DROPDOWN_LIMIT,
  });
  const criteria = await listCriteria({ page: 1, limit: HR_DROPDOWN_LIMIT });

  return { departments: departments.items, criteria: criteria.items };
};

const loadCriteriaPage = (page) => {
  return listCriteria({ page, limit: HR_PAGE_LIMIT });
};

const toDateInput = (date) => {
  return date.slice(0, 10);
};

const toFormValues = (cycle) => {
  return {
    name: cycle.name,
    startDate: toDateInput(cycle.startDate),
    endDate: toDateInput(cycle.endDate),
    selfAssessmentDeadline: toDateInput(cycle.selfAssessmentDeadline),
    managerReviewDeadline: toDateInput(cycle.managerReviewDeadline),
    departmentIds: cycle.departments.map((department) => department.id),
    criterionIds: cycle.criteria.map((criterion) => criterion.id),
  };
};

const toCycleData = (values) => {
  return { ...values, name: values.name.trim() };
};

const buildExtendData = (values, initialValues) => {
  const data = {};

  if (values.selfAssessmentDeadline !== initialValues.selfAssessmentDeadline) {
    data.selfAssessmentDeadline = values.selfAssessmentDeadline;
  }

  if (values.managerReviewDeadline !== initialValues.managerReviewDeadline) {
    data.managerReviewDeadline = values.managerReviewDeadline;
  }

  if (values.endDate !== initialValues.endDate) {
    data.endDate = values.endDate;
  }

  return data;
};

const getCloseSummary = (summary) => {
  if (summary.rejectedReopenRequests === null) {
    return CYCLE_UI.REVIEW_COUNTS(
      summary.completedReviews,
      summary.totalReviews,
    );
  }

  return CYCLE_UI.CLOSE_SUMMARY(
    summary.completedReviews,
    summary.totalReviews,
    summary.rejectedReopenRequests,
  );
};

const getEmployeesWithoutManager = (error) => {
  const details = error.response?.data?.error;

  if (!Array.isArray(details)) {
    return null;
  }

  return details.map((employee) => employee.fullName).join(", ");
};

const CheckboxList = ({ label, name, items, selectedIds, emptyText, ...inputProps }) => {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-foreground">
        {label}
      </legend>
      <div className="flex max-h-40 flex-col gap-2 overflow-y-auto rounded-band border border-input bg-card p-3.5">
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">{emptyText}</p>
        )}
        {items.map((item) => (
          <label key={item.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name={name}
              value={item.id}
              checked={selectedIds.includes(item.id)}
              className="size-4"
              {...inputProps}
            />
            {item.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

const DetailRow = ({ label, children }) => {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-medium text-muted-foreground uppercase">
        {label}
      </p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
};

const CycleDetailsDialog = ({ cycleId, onClose }) => {
  const loadCycle = useCallback(() => getCycle(cycleId), [cycleId]);
  const { data: cycle, error, isLoading, reload } = useApiData(loadCycle);

  const renderDetails = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-base font-semibold text-foreground">
            {cycle.name}
          </p>
          <StatusChip tone={CYCLE_STATUS_TONES[cycle.status]}>
            {CYCLE_STATUS_LABELS[cycle.status]}
          </StatusChip>
        </div>
        <DetailRow label={CYCLE_UI.PERIOD_LABEL}>
          {CYCLE_UI.PERIOD(
            formatShortDate(cycle.startDate),
            formatShortDate(cycle.endDate),
          )}
        </DetailRow>
        <DetailRow label={CYCLE_UI.SELF_DEADLINE_LABEL}>
          {formatShortDate(cycle.selfAssessmentDeadline)}
        </DetailRow>
        <DetailRow label={CYCLE_UI.MANAGER_DEADLINE_LABEL}>
          {formatShortDate(cycle.managerReviewDeadline)}
        </DetailRow>
        <DetailRow label={CYCLE_UI.DEPARTMENTS_LABEL}>
          {cycle.departments.length === 0
            ? CYCLE_UI.NONE
            : cycle.departments.map((department) => department.name).join(", ")}
        </DetailRow>
        <DetailRow label={CYCLE_UI.CRITERIA_LABEL}>
          {cycle.criteria.length === 0
            ? CYCLE_UI.NONE
            : cycle.criteria.map((criterion) => criterion.name).join(", ")}
        </DetailRow>
        <DetailRow label={CYCLE_UI.REVIEWS_LABEL}>
          {CYCLE_UI.REVIEW_COUNTS(
            cycle.reviewCounts.completed,
            cycle.reviewCounts.total,
          )}
        </DetailRow>
      </div>
    );
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-card sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg">{CYCLE_UI.DETAILS_TITLE}</DialogTitle>
        </DialogHeader>
        {renderDetails()}
        <DialogFooter className="mt-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="h-10 rounded-band"
          >
            {CYCLE_UI.CLOSE_DIALOG}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ExtendDeadlinesDialog = ({ cycle, onClose, onExtended }) => {
  const handleExtend = async (values) => {
    try {
      await extendDeadlines(
        cycle.id,
        buildExtendData(values, formik.initialValues),
      );
      toast.success(CYCLE_UI.EXTENDED);
      onExtended();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: {
      selfAssessmentDeadline: toDateInput(cycle.selfAssessmentDeadline),
      managerReviewDeadline: toDateInput(cycle.managerReviewDeadline),
      endDate: toDateInput(cycle.endDate),
    },
    validationSchema: extendDeadlinesSchema,
    onSubmit: handleExtend,
  });

  return (
    <Dialog open onOpenChange={formik.isSubmitting ? undefined : onClose}>
      <DialogContent className="rounded-card sm:max-w-md">
        <form
          noValidate
          onSubmit={formik.handleSubmit}
          className="flex flex-col gap-5"
        >
          <DialogHeader>
            <DialogTitle className="text-lg">{CYCLE_UI.EXTEND_TITLE}</DialogTitle>
            <DialogDescription>{CYCLE_UI.EXTEND_DESCRIPTION}</DialogDescription>
          </DialogHeader>

          <FormField
            id="extendSelfAssessmentDeadline"
            name="selfAssessmentDeadline"
            type="date"
            label={CYCLE_UI.SELF_DEADLINE_LABEL}
            value={formik.values.selfAssessmentDeadline}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.selfAssessmentDeadline &&
              formik.errors.selfAssessmentDeadline
            }
            disabled={formik.isSubmitting}
          />
          <FormField
            id="extendManagerReviewDeadline"
            name="managerReviewDeadline"
            type="date"
            label={CYCLE_UI.MANAGER_DEADLINE_LABEL}
            value={formik.values.managerReviewDeadline}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={
              formik.touched.managerReviewDeadline &&
              formik.errors.managerReviewDeadline
            }
            disabled={formik.isSubmitting}
          />
          <FormField
            id="extendEndDate"
            name="endDate"
            type="date"
            label={CYCLE_UI.END_DATE_LABEL}
            value={formik.values.endDate}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.endDate && formik.errors.endDate}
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
              {CYCLE_UI.CANCEL}
            </Button>
            <Button
              type="submit"
              disabled={formik.isSubmitting || !formik.dirty}
              className="h-10 rounded-band"
            >
              {formik.isSubmitting && <Spinner className="size-4" />}
              {formik.isSubmitting ? CYCLE_UI.SAVING : CYCLE_UI.SAVE}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const RenameCriterionDialog = ({ criterion, onClose, onRenamed }) => {
  const handleRename = async ({ name }) => {
    try {
      await updateCriterion(criterion.id, { name: name.trim() });
      toast.success(CRITERION_UI.UPDATED);
      onRenamed();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { name: criterion.name },
    validationSchema: criterionSchema,
    onSubmit: handleRename,
  });

  return (
    <Dialog open onOpenChange={formik.isSubmitting ? undefined : onClose}>
      <DialogContent className="rounded-card sm:max-w-md">
        <form
          noValidate
          onSubmit={formik.handleSubmit}
          className="flex flex-col gap-5"
        >
          <DialogHeader>
            <DialogTitle className="text-lg">
              {CRITERION_UI.RENAME_TITLE}
            </DialogTitle>
            <DialogDescription>{CRITERION_UI.RENAME_DESCRIPTION}</DialogDescription>
          </DialogHeader>

          <FormField
            id="criterionName"
            name="name"
            label={CRITERION_UI.RENAME_LABEL}
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.name && formik.errors.name}
            disabled={formik.isSubmitting}
            maxLength={CRITERION_NAME_MAX_LENGTH}
          />

          <DialogFooter className="mt-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={formik.isSubmitting}
              className="h-10 rounded-band"
            >
              {CRITERION_UI.CANCEL}
            </Button>
            <Button
              type="submit"
              disabled={formik.isSubmitting || !formik.dirty}
              className="h-10 rounded-band"
            >
              {formik.isSubmitting && <Spinner className="size-4" />}
              {formik.isSubmitting ? CRITERION_UI.SAVING : CRITERION_UI.SAVE}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const CriteriaSection = ({ onChanged }) => {
  const [page, setPage] = useState(1);
  const [renamingCriterion, setRenamingCriterion] = useState(null);
  const [deletingCriterion, setDeletingCriterion] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPage = useCallback(() => loadCriteriaPage(page), [page]);
  const { data, error, isLoading, reload } = useApiData(loadPage);

  const reloadAll = () => {
    reload();
    onChanged();
  };

  const handleAdd = async ({ name }) => {
    try {
      await createCriterion({ name: name.trim() });
      toast.success(CRITERION_UI.CREATED);
      formik.resetForm();
      reloadAll();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { name: "" },
    validationSchema: criterionSchema,
    onSubmit: handleAdd,
  });

  const handleRenamed = () => {
    setRenamingCriterion(null);
    reloadAll();
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await deleteCriterion(deletingCriterion.id);
      toast.success(CRITERION_UI.DELETED);
      setDeletingCriterion(null);
      if (data.items.length === 1 && page > 1) {
        setPage(page - 1);
        onChanged();
      } else {
        reloadAll();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  const renderList = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (data.items.length === 0) {
      return (
        <StateMessage
          icon={ListChecks}
          title={CRITERION_UI.EMPTY_TITLE}
          description={CRITERION_UI.EMPTY_TEXT}
        />
      );
    }

    const totalPages = Math.max(1, Math.ceil(data.total / data.limit));

    return (
      <>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{CRITERION_UI.NAME_COLUMN}</th>
              <th className="pb-3 font-medium">{CRITERION_UI.USAGE_COLUMN}</th>
              <th className="pb-3 font-medium">
                <span className="sr-only">{CRITERION_UI.ACTIONS_COLUMN}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((criterion) => (
              <tr key={criterion.id} className="border-t">
                <td className="py-3 pr-4 font-medium text-foreground">
                  {criterion.name}
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {CRITERION_UI.USED_IN(criterion.cycleCount)}
                </td>
                <td className="py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRenamingCriterion(criterion)}
                    >
                      <Pencil aria-hidden="true" />
                      {CRITERION_UI.RENAME}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingCriterion(criterion)}
                    >
                      <Trash2 aria-hidden="true" />
                      {CRITERION_UI.DELETE}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {CRITERION_UI.PAGE_OF(data.page, totalPages)}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-band"
            >
              {CRITERION_UI.PREVIOUS}
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-band"
            >
              {CRITERION_UI.NEXT}
            </Button>
          </div>
        </div>
      </>
    );
  };

  return (
    <SectionCard title={CRITERION_UI.TITLE}>
      <form
        noValidate
        onSubmit={formik.handleSubmit}
        className="mb-6 flex items-end gap-3"
      >
        <FormField
          id="newCriterionName"
          name="name"
          label={CRITERION_UI.NAME_LABEL}
          placeholder={CRITERION_UI.NAME_PLACEHOLDER}
          value={formik.values.name}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.name && formik.errors.name}
          disabled={formik.isSubmitting}
          maxLength={CRITERION_NAME_MAX_LENGTH}
          className="max-w-md flex-1"
        />
        <Button
          type="submit"
          disabled={formik.isSubmitting}
          className="h-12 rounded-band"
        >
          {formik.isSubmitting ? (
            <Spinner className="size-4" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          {formik.isSubmitting ? CRITERION_UI.ADDING : CRITERION_UI.ADD}
        </Button>
      </form>

      {renderList()}

      {renamingCriterion && (
        <RenameCriterionDialog
          criterion={renamingCriterion}
          onClose={() => setRenamingCriterion(null)}
          onRenamed={handleRenamed}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingCriterion)}
        onOpenChange={() => setDeletingCriterion(null)}
        icon={Trash2}
        tone="red"
        title={CRITERION_UI.DELETE_TITLE}
        description={
          deletingCriterion
            ? CRITERION_UI.DELETE_TEXT(deletingCriterion.name)
            : ""
        }
        confirmLabel={CRITERION_UI.DELETE_CONFIRM}
        busyLabel={CRITERION_UI.DELETING}
        cancelLabel={CRITERION_UI.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleDelete}
      />
    </SectionCard>
  );
};

const ReviewCyclesPage = () => {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCycle, setEditingCycle] = useState(null);
  const [loadingEditId, setLoadingEditId] = useState(null);
  const [viewingCycleId, setViewingCycleId] = useState(null);
  const [extendingCycle, setExtendingCycle] = useState(null);
  const [activatingCycle, setActivatingCycle] = useState(null);
  const [closingCycle, setClosingCycle] = useState(null);
  const [deletingCycle, setDeletingCycle] = useState(null);
  const [isBusy, setIsBusy] = useState(false);

  const loadPage = useCallback(() => loadCycles(status, page), [status, page]);
  const { data, error, isLoading, reload } = useApiData(loadPage);
  const options = useApiData(loadOptions);

  const departments = options.data ? options.data.departments : [];
  const criteria = options.data ? options.data.criteria : [];

  const handleSave = async (values) => {
    try {
      if (editingCycle) {
        await updateCycle(editingCycle.id, toCycleData(values));
        toast.success(CYCLE_UI.UPDATED);
      } else {
        await createCycle(toCycleData(values));
        toast.success(CYCLE_UI.CREATED);
      }
      setIsFormOpen(false);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: EMPTY_FORM,
    validationSchema: cycleSchema,
    onSubmit: handleSave,
  });

  const openCreate = () => {
    setEditingCycle(null);
    formik.resetForm({ values: EMPTY_FORM });
    setIsFormOpen(true);
  };

  const openEdit = async (cycle) => {
    setLoadingEditId(cycle.id);

    try {
      const fullCycle = await getCycle(cycle.id);
      setEditingCycle(fullCycle);
      formik.resetForm({ values: toFormValues(fullCycle) });
      setIsFormOpen(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoadingEditId(null);
    }
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const handleExtended = () => {
    setExtendingCycle(null);
    reload();
  };

  const handleActivate = async () => {
    setIsBusy(true);

    try {
      const result = await activateCycle(activatingCycle.id);
      toast.success(CYCLE_UI.ACTIVATED(result.reviewsCreated));
      setActivatingCycle(null);
      reload();
    } catch (error) {
      const names = getEmployeesWithoutManager(error);
      if (names) {
        toast.error(getErrorMessage(error), { description: names });
      } else {
        toast.error(getErrorMessage(error));
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleClose = async () => {
    setIsBusy(true);

    try {
      const result = await closeCycle(closingCycle.id);
      toast.success(CYCLE_UI.CLOSED, {
        description: getCloseSummary(result.summary),
      });
      setClosingCycle(null);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    setIsBusy(true);

    try {
      await deleteCycle(deletingCycle.id);
      toast.success(CYCLE_UI.DELETED);
      setDeletingCycle(null);
      if (data.items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsBusy(false);
    }
  };

  const renderActions = (cycle) => {
    return (
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setViewingCycleId(cycle.id)}
        >
          <Eye aria-hidden="true" />
          {CYCLE_UI.VIEW}
        </Button>
        {cycle.status === CYCLE_STATUS.DRAFT && (
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={loadingEditId === cycle.id}
              onClick={() => openEdit(cycle)}
            >
              {loadingEditId === cycle.id ? (
                <Spinner className="size-3.5" />
              ) : (
                <Pencil aria-hidden="true" />
              )}
              {CYCLE_UI.EDIT}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActivatingCycle(cycle)}
            >
              <Play aria-hidden="true" />
              {CYCLE_UI.ACTIVATE}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeletingCycle(cycle)}
            >
              <Trash2 aria-hidden="true" />
              {CYCLE_UI.DELETE}
            </Button>
          </>
        )}
        {cycle.status === CYCLE_STATUS.ACTIVE && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExtendingCycle(cycle)}
            >
              <CalendarPlus aria-hidden="true" />
              {CYCLE_UI.EXTEND}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setClosingCycle(cycle)}
            >
              <Lock aria-hidden="true" />
              {CYCLE_UI.CLOSE}
            </Button>
          </>
        )}
      </div>
    );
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

    if (error || options.error) {
      return (
        <ErrorState
          error={error || options.error}
          onRetry={() => {
            reload();
            options.reload();
          }}
        />
      );
    }

    if (data.items.length === 0) {
      return (
        <StateMessage
          icon={CalendarRange}
          title={status ? CYCLE_UI.NO_MATCH_TITLE : CYCLE_UI.EMPTY_TITLE}
          description={status ? CYCLE_UI.NO_MATCH_TEXT : CYCLE_UI.EMPTY_TEXT}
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
                <th className="pb-3 font-medium">{CYCLE_UI.NAME_COLUMN}</th>
                <th className="pb-3 font-medium">{CYCLE_UI.STATUS_COLUMN}</th>
                <th className="pb-3 font-medium">{CYCLE_UI.PERIOD_COLUMN}</th>
                <th className="pb-3 font-medium">{CYCLE_UI.SELF_DUE_COLUMN}</th>
                <th className="pb-3 font-medium">
                  {CYCLE_UI.MANAGER_DUE_COLUMN}
                </th>
                <th className="pb-3 font-medium">
                  <span className="sr-only">{CYCLE_UI.ACTIONS_COLUMN}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((cycle) => (
                <tr key={cycle.id} className="border-t">
                  <td className="py-3 pr-4 font-medium text-foreground">
                    {cycle.name}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusChip tone={CYCLE_STATUS_TONES[cycle.status]}>
                      {CYCLE_STATUS_LABELS[cycle.status]}
                    </StatusChip>
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {CYCLE_UI.PERIOD(
                      formatShortDate(cycle.startDate),
                      formatShortDate(cycle.endDate),
                    )}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {formatShortDate(cycle.selfAssessmentDeadline)}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {formatShortDate(cycle.managerReviewDeadline)}
                  </td>
                  <td className="py-3">{renderActions(cycle)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {CYCLE_UI.PAGE_OF(data.page, totalPages)}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-band"
            >
              {CYCLE_UI.PREVIOUS}
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-band"
            >
              {CYCLE_UI.NEXT}
            </Button>
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader
        title={PAGE_TITLES.REVIEW_CYCLES}
        description={CYCLE_UI.DESCRIPTION}
        actions={
          <Button onClick={openCreate} className="h-10 rounded-band">
            <Plus aria-hidden="true" />
            {CYCLE_UI.NEW}
          </Button>
        }
      />

      <div className="mt-8 max-w-xs">
        <select
          value={status}
          onChange={handleStatusChange}
          aria-label={CYCLE_UI.STATUS_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{CYCLE_UI.ALL_STATUSES}</option>
          {Object.values(CYCLE_STATUS).map((statusOption) => (
            <option key={statusOption} value={statusOption}>
              {CYCLE_STATUS_LABELS[statusOption]}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">{renderBody()}</div>

      <div className="mt-10">
        <CriteriaSection onChanged={options.reload} />
      </div>

      <Dialog
        open={isFormOpen}
        onOpenChange={formik.isSubmitting ? undefined : setIsFormOpen}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-card sm:max-w-lg">
          <form
            noValidate
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-5"
          >
            <DialogHeader>
              <DialogTitle className="text-lg">
                {editingCycle ? CYCLE_UI.EDIT_TITLE : CYCLE_UI.CREATE_TITLE}
              </DialogTitle>
              <DialogDescription>{CYCLE_UI.FORM_DESCRIPTION}</DialogDescription>
            </DialogHeader>

            <FormField
              id="name"
              name="name"
              label={CYCLE_UI.NAME_LABEL}
              placeholder={CYCLE_UI.NAME_PLACEHOLDER}
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && formik.errors.name}
              disabled={formik.isSubmitting}
              maxLength={CYCLE_NAME_MAX_LENGTH}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="startDate"
                name="startDate"
                type="date"
                label={CYCLE_UI.START_DATE_LABEL}
                value={formik.values.startDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.startDate && formik.errors.startDate}
                disabled={formik.isSubmitting}
              />
              <FormField
                id="endDate"
                name="endDate"
                type="date"
                label={CYCLE_UI.END_DATE_LABEL}
                value={formik.values.endDate}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.endDate && formik.errors.endDate}
                disabled={formik.isSubmitting}
              />
              <FormField
                id="selfAssessmentDeadline"
                name="selfAssessmentDeadline"
                type="date"
                label={CYCLE_UI.SELF_DEADLINE_LABEL}
                value={formik.values.selfAssessmentDeadline}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.selfAssessmentDeadline &&
                  formik.errors.selfAssessmentDeadline
                }
                disabled={formik.isSubmitting}
              />
              <FormField
                id="managerReviewDeadline"
                name="managerReviewDeadline"
                type="date"
                label={CYCLE_UI.MANAGER_DEADLINE_LABEL}
                value={formik.values.managerReviewDeadline}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={
                  formik.touched.managerReviewDeadline &&
                  formik.errors.managerReviewDeadline
                }
                disabled={formik.isSubmitting}
              />
            </div>

            <CheckboxList
              label={CYCLE_UI.DEPARTMENTS_LABEL}
              name="departmentIds"
              items={departments}
              selectedIds={formik.values.departmentIds}
              emptyText={CYCLE_UI.NO_DEPARTMENTS}
              onChange={formik.handleChange}
              disabled={formik.isSubmitting}
            />

            <CheckboxList
              label={CYCLE_UI.CRITERIA_LABEL}
              name="criterionIds"
              items={criteria}
              selectedIds={formik.values.criterionIds}
              emptyText={CYCLE_UI.NO_CRITERIA}
              onChange={formik.handleChange}
              disabled={formik.isSubmitting}
            />

            <DialogFooter className="mt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                disabled={formik.isSubmitting}
                className="h-10 rounded-band"
              >
                {CYCLE_UI.CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={formik.isSubmitting || !formik.dirty}
                className="h-10 rounded-band"
              >
                {formik.isSubmitting && <Spinner className="size-4" />}
                {formik.isSubmitting ? CYCLE_UI.SAVING : CYCLE_UI.SAVE}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {viewingCycleId && (
        <CycleDetailsDialog
          cycleId={viewingCycleId}
          onClose={() => setViewingCycleId(null)}
        />
      )}

      {extendingCycle && (
        <ExtendDeadlinesDialog
          cycle={extendingCycle}
          onClose={() => setExtendingCycle(null)}
          onExtended={handleExtended}
        />
      )}

      <ConfirmDialog
        open={Boolean(activatingCycle)}
        onOpenChange={() => setActivatingCycle(null)}
        icon={Play}
        title={CYCLE_UI.ACTIVATE_TITLE}
        description={
          activatingCycle ? CYCLE_UI.ACTIVATE_TEXT(activatingCycle.name) : ""
        }
        confirmLabel={CYCLE_UI.ACTIVATE_CONFIRM}
        busyLabel={CYCLE_UI.ACTIVATING}
        cancelLabel={CYCLE_UI.CANCEL}
        isBusy={isBusy}
        onConfirm={handleActivate}
      />

      <ConfirmDialog
        open={Boolean(closingCycle)}
        onOpenChange={() => setClosingCycle(null)}
        icon={Lock}
        tone="red"
        title={CYCLE_UI.CLOSE_TITLE}
        description={closingCycle ? CYCLE_UI.CLOSE_TEXT(closingCycle.name) : ""}
        confirmLabel={CYCLE_UI.CLOSE_CONFIRM}
        busyLabel={CYCLE_UI.CLOSING}
        cancelLabel={CYCLE_UI.CANCEL}
        isBusy={isBusy}
        onConfirm={handleClose}
      />

      <ConfirmDialog
        open={Boolean(deletingCycle)}
        onOpenChange={() => setDeletingCycle(null)}
        icon={Trash2}
        tone="red"
        title={CYCLE_UI.DELETE_TITLE}
        description={
          deletingCycle ? CYCLE_UI.DELETE_TEXT(deletingCycle.name) : ""
        }
        confirmLabel={CYCLE_UI.DELETE_CONFIRM}
        busyLabel={CYCLE_UI.DELETING}
        cancelLabel={CYCLE_UI.CANCEL}
        isBusy={isBusy}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default ReviewCyclesPage;
