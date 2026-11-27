import { useFormik } from "formik";
import { Pencil, Plus, RotateCcw, Search, UserX, Users } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EMPLOYEE_NAME_MAX_LENGTH,
  EMPLOYEE_UI,
  HR_DROPDOWN_LIMIT,
  HR_PAGE_LIMIT,
  PAGE_TITLES,
  ROLE_CHIP_TONES,
  ROLE_LABELS,
  ROLES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import {
  createEmployeeSchema,
  employeeSchema,
} from "@/schemas/employee.schema";
import { listDepartments } from "@/services/department.service";
import {
  createEmployee,
  deactivateEmployee,
  listEmployees,
  reactivateEmployee,
  updateEmployee,
} from "@/services/employee.service";
import { getErrorMessage } from "@/utils/api.util";

const SELECT_CLASS =
  "h-12 w-full rounded-band border border-input bg-card px-3.5 text-[15px]";

const EMPTY_FORM = {
  fullName: "",
  email: "",
  password: "",
  role: ROLES.EMPLOYEE,
  departmentId: "",
  managerId: "",
};

const loadEmployees = (filters) => {
  return listEmployees({ ...filters, limit: HR_PAGE_LIMIT });
};

const loadOptions = async () => {
  const departments = await listDepartments({
    page: 1,
    limit: HR_DROPDOWN_LIMIT,
  });
  const managers = await listEmployees({
    role: ROLES.MANAGER,
    isActive: true,
    page: 1,
    limit: HR_DROPDOWN_LIMIT,
  });

  return { departments: departments.items, managers: managers.items };
};

const toFormValues = (employee) => {
  return {
    fullName: employee.fullName,
    email: employee.email,
    password: "",
    role: employee.role,
    departmentId: employee.department ? employee.department.id : "",
    managerId: employee.manager ? employee.manager.id : "",
  };
};

const buildCreateData = (values) => {
  const data = {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    password: values.password,
    role: values.role,
  };

  if (values.departmentId) {
    data.departmentId = values.departmentId;
  }

  if (values.role === ROLES.HR) {
    return data;
  }

  if (values.managerId) {
    data.managerId = values.managerId;
  }

  return data;
};

const buildUpdateData = (values, initialValues) => {
  const data = {};

  if (values.fullName !== initialValues.fullName) {
    data.fullName = values.fullName.trim();
  }

  if (values.email !== initialValues.email) {
    data.email = values.email.trim();
  }

  if (values.role !== initialValues.role) {
    data.role = values.role;
  }

  if (values.departmentId !== initialValues.departmentId) {
    data.departmentId = values.departmentId;
  }

  if (values.role === ROLES.HR) {
    return data;
  }

  if (values.managerId !== initialValues.managerId) {
    data.managerId = values.managerId || null;
  }

  return data;
};

const SelectField = ({ id, label, children, ...selectProps }) => {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      <select id={id} className={SELECT_CLASS} {...selectProps}>
        {children}
      </select>
    </div>
  );
};

const EmployeesPage = () => {
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deactivatingEmployee, setDeactivatingEmployee] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [reactivatingId, setReactivatingId] = useState(null);

  const loadPage = useCallback(
    () =>
      loadEmployees({ search, departmentId, role, isActive: status, page }),
    [search, departmentId, role, status, page],
  );
  const { data, error, isLoading, reload } = useApiData(loadPage);
  const options = useApiData(loadOptions);

  const departments = options.data ? options.data.departments : [];
  const managers = options.data ? options.data.managers : [];
  const hasFilters = search || departmentId || role || status;

  const reloadAll = () => {
    reload();
    options.reload();
  };

  const handleSave = async (values) => {
    try {
      if (editingEmployee) {
        await updateEmployee(
          editingEmployee.id,
          buildUpdateData(values, formik.initialValues),
        );
        toast.success(EMPLOYEE_UI.UPDATED);
      } else {
        await createEmployee(buildCreateData(values));
        toast.success(EMPLOYEE_UI.CREATED);
      }
      setIsFormOpen(false);
      reloadAll();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: EMPTY_FORM,
    validationSchema: editingEmployee ? employeeSchema : createEmployeeSchema,
    onSubmit: handleSave,
  });

  const openCreate = () => {
    setEditingEmployee(null);
    formik.resetForm({ values: EMPTY_FORM });
    setIsFormOpen(true);
  };

  const openEdit = (employee) => {
    setEditingEmployee(employee);
    formik.resetForm({ values: toFormValues(employee) });
    setIsFormOpen(true);
  };

  const handleFilterChange = (setFilter, value) => {
    setFilter(value);
    setPage(1);
  };

  const handleDeactivate = async () => {
    setIsDeactivating(true);

    try {
      await deactivateEmployee(deactivatingEmployee.id);
      toast.success(EMPLOYEE_UI.DEACTIVATED);
      setDeactivatingEmployee(null);
      reloadAll();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeactivating(false);
    }
  };

  const handleReactivate = async (employee) => {
    setReactivatingId(employee.id);

    try {
      await reactivateEmployee(employee.id);
      toast.success(EMPLOYEE_UI.REACTIVATED);
      reloadAll();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setReactivatingId(null);
    }
  };

  const renderBody = () => {
    if (isLoading || options.isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }

    if (error || options.error) {
      return <ErrorState error={error || options.error} onRetry={reloadAll} />;
    }

    if (data.items.length === 0) {
      return (
        <StateMessage
          icon={Users}
          title={hasFilters ? EMPLOYEE_UI.NO_MATCH_TITLE : EMPLOYEE_UI.EMPTY_TITLE}
          description={
            hasFilters ? EMPLOYEE_UI.NO_MATCH_TEXT : EMPLOYEE_UI.EMPTY_TEXT
          }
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
                <th className="pb-3 font-medium">{EMPLOYEE_UI.NAME_COLUMN}</th>
                <th className="pb-3 font-medium">{EMPLOYEE_UI.ROLE_COLUMN}</th>
                <th className="pb-3 font-medium">
                  {EMPLOYEE_UI.DEPARTMENT_COLUMN}
                </th>
                <th className="pb-3 font-medium">
                  {EMPLOYEE_UI.MANAGER_COLUMN}
                </th>
                <th className="pb-3 font-medium">{EMPLOYEE_UI.STATUS_COLUMN}</th>
                <th className="pb-3 font-medium">
                  <span className="sr-only">{EMPLOYEE_UI.ACTIONS_COLUMN}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((employee) => (
                <tr key={employee.id} className="border-t">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">
                      {employee.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {employee.email}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <StatusChip tone={ROLE_CHIP_TONES[employee.role]}>
                      {ROLE_LABELS[employee.role]}
                    </StatusChip>
                  </td>
                  <td className="py-3 pr-4">
                    {employee.department
                      ? employee.department.name
                      : EMPLOYEE_UI.NO_VALUE}
                  </td>
                  <td className="py-3 pr-4">
                    {employee.manager
                      ? employee.manager.fullName
                      : EMPLOYEE_UI.NO_VALUE}
                  </td>
                  <td className="py-3 pr-4">
                    {employee.isActive ? (
                      <StatusChip tone="green">{EMPLOYEE_UI.ACTIVE}</StatusChip>
                    ) : (
                      <StatusChip tone="neutral">
                        {EMPLOYEE_UI.INACTIVE}
                      </StatusChip>
                    )}
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(employee)}
                      >
                        <Pencil aria-hidden="true" />
                        {EMPLOYEE_UI.EDIT}
                      </Button>
                      {employee.isActive ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeactivatingEmployee(employee)}
                        >
                          <UserX aria-hidden="true" />
                          {EMPLOYEE_UI.DEACTIVATE}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={reactivatingId === employee.id}
                          onClick={() => handleReactivate(employee)}
                        >
                          {reactivatingId === employee.id ? (
                            <Spinner className="size-3.5" />
                          ) : (
                            <RotateCcw aria-hidden="true" />
                          )}
                          {reactivatingId === employee.id
                            ? EMPLOYEE_UI.REACTIVATING
                            : EMPLOYEE_UI.REACTIVATE}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">
            {EMPLOYEE_UI.PAGE_OF(data.page, totalPages)}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded-band"
            >
              {EMPLOYEE_UI.PREVIOUS}
            </Button>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="rounded-band"
            >
              {EMPLOYEE_UI.NEXT}
            </Button>
          </div>
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader
        title={PAGE_TITLES.EMPLOYEES}
        description={EMPLOYEE_UI.DESCRIPTION}
        actions={
          <Button onClick={openCreate} className="h-10 rounded-band">
            <Plus aria-hidden="true" />
            {EMPLOYEE_UI.NEW}
          </Button>
        }
      />

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => handleFilterChange(setSearch, event.target.value)}
            placeholder={EMPLOYEE_UI.SEARCH_PLACEHOLDER}
            aria-label={EMPLOYEE_UI.SEARCH_LABEL}
            className="h-12 rounded-band border-input bg-card pl-11 text-[15px]"
          />
        </div>
        <select
          value={departmentId}
          onChange={(event) =>
            handleFilterChange(setDepartmentId, event.target.value)
          }
          aria-label={EMPLOYEE_UI.DEPARTMENT_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{EMPLOYEE_UI.ALL_DEPARTMENTS}</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
        <select
          value={role}
          onChange={(event) => handleFilterChange(setRole, event.target.value)}
          aria-label={EMPLOYEE_UI.ROLE_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{EMPLOYEE_UI.ALL_ROLES}</option>
          {Object.values(ROLES).map((roleOption) => (
            <option key={roleOption} value={roleOption}>
              {ROLE_LABELS[roleOption]}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(event) => handleFilterChange(setStatus, event.target.value)}
          aria-label={EMPLOYEE_UI.STATUS_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{EMPLOYEE_UI.ALL_STATUSES}</option>
          <option value="true">{EMPLOYEE_UI.ACTIVE}</option>
          <option value="false">{EMPLOYEE_UI.INACTIVE}</option>
        </select>
      </div>

      <div className="mt-6">{renderBody()}</div>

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
                {editingEmployee
                  ? EMPLOYEE_UI.EDIT_TITLE
                  : EMPLOYEE_UI.CREATE_TITLE}
              </DialogTitle>
              <DialogDescription>{EMPLOYEE_UI.FORM_DESCRIPTION}</DialogDescription>
            </DialogHeader>

            <FormField
              id="fullName"
              name="fullName"
              label={EMPLOYEE_UI.FULL_NAME_LABEL}
              placeholder={EMPLOYEE_UI.FULL_NAME_PLACEHOLDER}
              value={formik.values.fullName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.fullName && formik.errors.fullName}
              disabled={formik.isSubmitting}
              maxLength={EMPLOYEE_NAME_MAX_LENGTH}
            />

            <FormField
              id="email"
              name="email"
              type="email"
              label={EMPLOYEE_UI.EMAIL_LABEL}
              placeholder={EMPLOYEE_UI.EMAIL_PLACEHOLDER}
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && formik.errors.email}
              disabled={formik.isSubmitting}
            />

            {!editingEmployee && (
              <FormField
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                label={EMPLOYEE_UI.PASSWORD_LABEL}
                placeholder={EMPLOYEE_UI.PASSWORD_PLACEHOLDER}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && formik.errors.password}
                disabled={formik.isSubmitting}
              />
            )}

            <SelectField
              id="role"
              name="role"
              label={EMPLOYEE_UI.ROLE_LABEL}
              value={formik.values.role}
              onChange={formik.handleChange}
              disabled={formik.isSubmitting}
            >
              {Object.values(ROLES).map((roleOption) => (
                <option key={roleOption} value={roleOption}>
                  {ROLE_LABELS[roleOption]}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="departmentId"
              name="departmentId"
              label={EMPLOYEE_UI.DEPARTMENT_LABEL}
              value={formik.values.departmentId}
              onChange={formik.handleChange}
              disabled={formik.isSubmitting}
            >
              <option value="" disabled={Boolean(editingEmployee)}>
                {EMPLOYEE_UI.NO_DEPARTMENT}
              </option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </SelectField>

            {formik.values.role !== ROLES.HR && (
              <SelectField
                id="managerId"
                name="managerId"
                label={EMPLOYEE_UI.MANAGER_LABEL}
                value={formik.values.managerId}
                onChange={formik.handleChange}
                disabled={formik.isSubmitting}
              >
                <option value="">{EMPLOYEE_UI.NO_MANAGER}</option>
                {managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.fullName}
                  </option>
                ))}
              </SelectField>
            )}

            <DialogFooter className="mt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                disabled={formik.isSubmitting}
                className="h-10 rounded-band"
              >
                {EMPLOYEE_UI.CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={formik.isSubmitting || !formik.dirty}
                className="h-10 rounded-band"
              >
                {formik.isSubmitting && <Spinner className="size-4" />}
                {formik.isSubmitting ? EMPLOYEE_UI.SAVING : EMPLOYEE_UI.SAVE}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deactivatingEmployee)}
        onOpenChange={() => setDeactivatingEmployee(null)}
        icon={UserX}
        tone="red"
        title={EMPLOYEE_UI.DEACTIVATE_TITLE}
        description={
          deactivatingEmployee
            ? EMPLOYEE_UI.DEACTIVATE_TEXT(deactivatingEmployee.fullName)
            : ""
        }
        confirmLabel={EMPLOYEE_UI.DEACTIVATE_CONFIRM}
        busyLabel={EMPLOYEE_UI.DEACTIVATING}
        cancelLabel={EMPLOYEE_UI.CANCEL}
        isBusy={isDeactivating}
        onConfirm={handleDeactivate}
      />
    </div>
  );
};

export default EmployeesPage;
