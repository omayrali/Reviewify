import { CalendarRange, CircleCheck, History, SearchX, UserSearch } from "lucide-react";
import { useCallback, useState } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import ReviewHistorySearch from "@/components/common/ReviewHistorySearch";
import ReviewHistoryTable from "@/components/common/ReviewHistoryTable";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import CycleSelect from "@/components/hr/CycleSelect";
import {
  HISTORY_MESSAGES,
  HR_DASHBOARD_MESSAGES,
  HR_DROPDOWN_LIMIT,
  HR_REPORTS_MESSAGES,
  PAGE_TITLES,
  REVIEW_STATUS_CHIPS,
  ROLES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listDepartments } from "@/services/department.service";
import { listEmployees } from "@/services/employee.service";
import { getEmployeeHistory } from "@/services/history.service";
import { getLateReport } from "@/services/review-reporting.service";
import { isNotFoundError } from "@/utils/api.util";
import { filterReviewsByCycleName } from "@/utils/history.util";

const SELECT_CLASS = "h-12 w-full rounded-band border border-input bg-card px-3.5 text-[15px]";

const loadDepartments = async () => {
  const departments = await listDepartments({ page: 1, limit: HR_DROPDOWN_LIMIT });

  return departments.items;
};

const loadEmployees = async () => {
  const employees = await listEmployees({ page: 1, limit: HR_DROPDOWN_LIMIT });

  const reviewedEmployees = employees.items.filter(
    (employee) => employee.role === ROLES.EMPLOYEE || employee.role === ROLES.MANAGER,
  );

  return reviewedEmployees.sort((first, second) => first.fullName.localeCompare(second.fullName));
};

const getDepartmentName = (departments, departmentId) => {
  const department = departments.find((item) => item.id === departmentId);

  return department ? department.name : HR_REPORTS_MESSAGES.NO_DEPARTMENT;
};

const LateTable = ({ rows, departments }) => {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-3 font-medium">{HR_REPORTS_MESSAGES.EMPLOYEE}</th>
          <th className="pb-3 font-medium">{HR_REPORTS_MESSAGES.DEPARTMENT}</th>
          <th className="pb-3 font-medium">{HR_REPORTS_MESSAGES.STATUS}</th>
          <th className="pb-3 font-medium">{HR_REPORTS_MESSAGES.LATE_STAGE}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const chip = REVIEW_STATUS_CHIPS[row.status];

          return (
            <tr key={row.reviewId} className="border-t">
              <td className="py-3 pr-4 font-medium text-foreground">{row.employee.fullName}</td>
              <td className="py-3 pr-4">{getDepartmentName(departments, row.employee.departmentId)}</td>
              <td className="py-3 pr-4">
                <StatusChip tone={chip.tone}>{chip.label}</StatusChip>
              </td>
              <td className="py-3">
                <div className="flex flex-wrap gap-1.5">
                  {row.isSelfLate && <StatusChip tone="red">{HR_REPORTS_MESSAGES.SELF_LATE}</StatusChip>}
                  {row.isManagerLate && <StatusChip tone="red">{HR_REPORTS_MESSAGES.MANAGER_LATE}</StatusChip>}
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const EmployeeHistorySection = () => {
  const [employeeId, setEmployeeId] = useState("");
  const [search, setSearch] = useState("");

  const loadHistory = useCallback(async () => {
    if (!employeeId) {
      return null;
    }

    return getEmployeeHistory(employeeId);
  }, [employeeId]);
  const { data, error, isLoading, reload } = useApiData(loadHistory);
  const employeeOptions = useApiData(loadEmployees);

  const employees = employeeOptions.data ? employeeOptions.data : [];

  const handleEmployeeChange = (value) => {
    setEmployeeId(value);
    setSearch("");
  };

  const renderBody = () => {
    if (!employeeId) {
      return (
        <StateMessage
          icon={UserSearch}
          title={HR_REPORTS_MESSAGES.PICK_EMPLOYEE_TITLE}
          description={HR_REPORTS_MESSAGES.PICK_EMPLOYEE_TEXT}
        />
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (isLoading || !data) {
      return <Skeleton className="h-48" />;
    }

    if (data.reviews.length === 0) {
      return <StateMessage icon={History} title={HISTORY_MESSAGES.EMPTY_TITLE} description={HISTORY_MESSAGES.EMPTY_TEXT} />;
    }

    const shownReviews = filterReviewsByCycleName(data.reviews, search);

    return (
      <div className="flex flex-col gap-5">
        <ReviewHistorySearch value={search} onChange={setSearch} />

        {shownReviews.length === 0 ? (
          <StateMessage icon={SearchX} title={HISTORY_MESSAGES.NO_MATCH_TITLE} />
        ) : (
          <div className="overflow-x-auto">
            <ReviewHistoryTable reviews={shownReviews} />
          </div>
        )}
      </div>
    );
  };

  return (
    <SectionCard title={HR_REPORTS_MESSAGES.HISTORY_TITLE}>
      <select
        value={employeeId}
        onChange={(event) => handleEmployeeChange(event.target.value)}
        aria-label={HR_REPORTS_MESSAGES.EMPLOYEE_FILTER}
        className={`${SELECT_CLASS} mb-5 max-w-sm`}
      >
        <option value="">{HR_REPORTS_MESSAGES.SELECT_EMPLOYEE}</option>
        {employees.map((employee) => (
          <option key={employee.id} value={employee.id}>
            {employee.fullName}
          </option>
        ))}
      </select>

      {renderBody()}
    </SectionCard>
  );
};

const ReportsPage = () => {
  const [cycleId, setCycleId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [stage, setStage] = useState("");

  const loadReport = useCallback(
    () =>
      getLateReport({
        cycleId: cycleId || undefined,
        departmentId: departmentId || undefined,
        stage: stage || undefined,
      }),
    [cycleId, departmentId, stage],
  );
  const { data, error, isLoading, reload } = useApiData(loadReport);
  const departmentOptions = useApiData(loadDepartments);

  const departments = departmentOptions.data ? departmentOptions.data : [];

  const renderBody = () => {
    if (isLoading || departmentOptions.isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      );
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          icon={CalendarRange}
          title={HR_DASHBOARD_MESSAGES.NO_ACTIVE_CYCLE_TITLE}
          description={HR_DASHBOARD_MESSAGES.NO_ACTIVE_CYCLE_TEXT}
        />
      );
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (data.length === 0) {
      return (
        <StateMessage
          icon={CircleCheck}
          title={HR_REPORTS_MESSAGES.EMPTY_TITLE}
          description={HR_REPORTS_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    return (
      <SectionCard title={HR_REPORTS_MESSAGES.LATE_TITLE}>
        <div className="overflow-x-auto">
          <LateTable rows={data} departments={departments} />
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.REPORTS} description={HR_REPORTS_MESSAGES.DESCRIPTION} />

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <CycleSelect value={cycleId} onChange={setCycleId} />
        <select
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
          aria-label={HR_REPORTS_MESSAGES.DEPARTMENT_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{HR_REPORTS_MESSAGES.ALL_DEPARTMENTS}</option>
          {departments.map((department) => (
            <option key={department.id} value={department.id}>
              {department.name}
            </option>
          ))}
        </select>
        <select
          value={stage}
          onChange={(event) => setStage(event.target.value)}
          aria-label={HR_REPORTS_MESSAGES.STAGE_FILTER}
          className={SELECT_CLASS}
        >
          <option value="">{HR_REPORTS_MESSAGES.ALL_STAGES}</option>
          <option value="self">{HR_REPORTS_MESSAGES.SELF_STAGE}</option>
          <option value="manager">{HR_REPORTS_MESSAGES.MANAGER_STAGE}</option>
        </select>
      </div>

      <div className="mt-6">{renderBody()}</div>

      <div className="mt-8">
        <EmployeeHistorySection />
      </div>
    </div>
  );
};

export default ReportsPage;
