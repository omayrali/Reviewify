import { useFormik } from "formik";
import { Building2, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  DEPARTMENT_NAME_MAX_LENGTH,
  DEPARTMENT_UI,
  HR_PAGE_LIMIT,
  PAGE_TITLES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { departmentSchema } from "@/schemas/department.schema";
import {
  createDepartment,
  deleteDepartment,
  listDepartments,
  updateDepartment,
} from "@/services/department.service";
import { getErrorMessage } from "@/utils/api.util";

const loadDepartments = (search, page) => {
  return listDepartments({ search, page, limit: HR_PAGE_LIMIT });
};

const DepartmentsPage = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPage = useCallback(
    () => loadDepartments(search, page),
    [search, page],
  );
  const { data, error, isLoading, reload } = useApiData(loadPage);

  const handleSave = async ({ name }) => {
    try {
      if (editingDepartment) {
        await updateDepartment(editingDepartment.id, { name: name.trim() });
        toast.success(DEPARTMENT_UI.UPDATED);
      } else {
        await createDepartment({ name: name.trim() });
        toast.success(DEPARTMENT_UI.CREATED);
      }
      setIsFormOpen(false);
      reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: { name: "" },
    validationSchema: departmentSchema,
    onSubmit: handleSave,
  });

  const openCreate = () => {
    setEditingDepartment(null);
    formik.resetForm({ values: { name: "" } });
    setIsFormOpen(true);
  };

  const openEdit = (department) => {
    setEditingDepartment(department);
    formik.resetForm({ values: { name: department.name } });
    setIsFormOpen(true);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await deleteDepartment(deletingDepartment.id);
      toast.success(DEPARTMENT_UI.DELETED);
      setDeletingDepartment(null);
      if (data.items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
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

    if (data.items.length === 0) {
      return (
        <StateMessage
          icon={Building2}
          title={
            search ? DEPARTMENT_UI.NO_MATCH_TITLE : DEPARTMENT_UI.EMPTY_TITLE
          }
          description={
            search ? DEPARTMENT_UI.NO_MATCH_TEXT : DEPARTMENT_UI.EMPTY_TEXT
          }
        />
      );
    }

    const totalPages = Math.max(1, Math.ceil(data.total / data.limit));

    return (
      <SectionCard>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{DEPARTMENT_UI.NAME_COLUMN}</th>
              <th className="pb-3 font-medium">
                {DEPARTMENT_UI.EMPLOYEES_COLUMN}
              </th>
              <th className="pb-3 font-medium">
                <span className="sr-only">{DEPARTMENT_UI.ACTIONS_COLUMN}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((department) => (
              <tr key={department.id} className="border-t">
                <td className="py-3 font-medium text-foreground">
                  {department.name}
                </td>
                <td className="py-3">{department.employeeCount}</td>
                <td className="py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEdit(department)}
                    >
                      <Pencil aria-hidden="true" />
                      {DEPARTMENT_UI.EDIT}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeletingDepartment(department)}
                    >
                      <Trash2 aria-hidden="true" />
                      {DEPARTMENT_UI.DELETE}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {DEPARTMENT_UI.PAGE_OF(data.page, totalPages)}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-band"
            >
              {DEPARTMENT_UI.PREVIOUS}
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-band"
            >
              {DEPARTMENT_UI.NEXT}
            </Button>
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader
        title={PAGE_TITLES.DEPARTMENTS}
        description={DEPARTMENT_UI.DESCRIPTION}
        actions={
          <Button onClick={openCreate} className="h-10 rounded-band">
            <Plus aria-hidden="true" />
            {DEPARTMENT_UI.NEW}
          </Button>
        }
      />

      <div className="relative mt-8 max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={handleSearchChange}
          placeholder={DEPARTMENT_UI.SEARCH_PLACEHOLDER}
          aria-label={DEPARTMENT_UI.SEARCH_LABEL}
          className="h-12 rounded-band border-input bg-card pl-11 text-[15px]"
        />
      </div>

      <div className="mt-6">{renderBody()}</div>

      <Dialog
        open={isFormOpen}
        onOpenChange={formik.isSubmitting ? undefined : setIsFormOpen}
      >
        <DialogContent className="rounded-card sm:max-w-md">
          <form
            noValidate
            onSubmit={formik.handleSubmit}
            className="flex flex-col gap-5"
          >
            <DialogHeader>
              <DialogTitle className="text-lg">
                {editingDepartment
                  ? DEPARTMENT_UI.EDIT_TITLE
                  : DEPARTMENT_UI.CREATE_TITLE}
              </DialogTitle>
              <DialogDescription>
                {DEPARTMENT_UI.FORM_DESCRIPTION}
              </DialogDescription>
            </DialogHeader>

            <FormField
              id="name"
              name="name"
              label={DEPARTMENT_UI.NAME_LABEL}
              placeholder={DEPARTMENT_UI.NAME_PLACEHOLDER}
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && formik.errors.name}
              disabled={formik.isSubmitting}
              maxLength={DEPARTMENT_NAME_MAX_LENGTH}
            />

            <DialogFooter className="mt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                disabled={formik.isSubmitting}
                className="h-10 rounded-band"
              >
                {DEPARTMENT_UI.CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={formik.isSubmitting || !formik.dirty}
                className="h-10 rounded-band"
              >
                {formik.isSubmitting && <Spinner className="size-4" />}
                {formik.isSubmitting
                  ? DEPARTMENT_UI.SAVING
                  : DEPARTMENT_UI.SAVE}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingDepartment)}
        onOpenChange={() => setDeletingDepartment(null)}
        icon={Trash2}
        tone="red"
        title={DEPARTMENT_UI.DELETE_TITLE}
        description={
          deletingDepartment
            ? DEPARTMENT_UI.DELETE_TEXT(deletingDepartment.name)
            : ""
        }
        confirmLabel={DEPARTMENT_UI.DELETE_CONFIRM}
        busyLabel={DEPARTMENT_UI.DELETING}
        cancelLabel={DEPARTMENT_UI.CANCEL}
        isBusy={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default DepartmentsPage;
