import { Building2, CalendarRange } from "lucide-react";
import { useCallback, useState } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import CycleSelect from "@/components/hr/CycleSelect";
import { HR_DASHBOARD_MESSAGES, PAGE_TITLES } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { getCompletionReport } from "@/services/review-reporting.service";
import { isNotFoundError } from "@/utils/api.util";

const getPercent = (completed, total) => {
  if (total === 0) {
    return 0;
  }

  return Math.round((completed / total) * 100);
};

const getTotals = (rows) => {
  const totals = { totalReviews: 0, completed: 0, late: 0 };

  for (const row of rows) {
    totals.totalReviews += row.totalReviews;
    totals.completed += row.completed;
    totals.late += row.late;
  }

  return totals;
};

const ProgressBar = ({ percent }) => {
  return (
    <div className="h-2 w-full rounded-full bg-muted">
      <div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
    </div>
  );
};

const CompletionTable = ({ rows }) => {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-3 font-medium">{HR_DASHBOARD_MESSAGES.DEPARTMENT}</th>
          <th className="pb-3 font-medium">{HR_DASHBOARD_MESSAGES.COMPLETED}</th>
          <th className="pb-3 font-medium">{HR_DASHBOARD_MESSAGES.PROGRESS}</th>
          <th className="pb-3" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const percent = getPercent(row.completed, row.totalReviews);

          return (
            <tr key={row.department.id} className="border-t">
              <td className="py-3 pr-4 font-medium text-foreground">{row.department.name}</td>
              <td className="py-3 pr-4 whitespace-nowrap">
                {HR_DASHBOARD_MESSAGES.COMPLETED_OF(row.completed, row.totalReviews)}
              </td>
              <td className="py-3 pr-4">
                <div className="flex items-center gap-3">
                  <ProgressBar percent={percent} />
                  <span className="w-10 text-right tabular-nums">{HR_DASHBOARD_MESSAGES.PERCENT(percent)}</span>
                </div>
              </td>
              <td className="py-3 text-right">
                {row.late > 0 && <StatusChip tone="red">{HR_DASHBOARD_MESSAGES.LATE(row.late)}</StatusChip>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const HrDashboardPage = () => {
  const [cycleId, setCycleId] = useState("");

  const loadReport = useCallback(() => getCompletionReport(cycleId || undefined), [cycleId]);
  const { data, error, isLoading, reload } = useApiData(loadReport);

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
          icon={Building2}
          title={HR_DASHBOARD_MESSAGES.EMPTY_TITLE}
          description={HR_DASHBOARD_MESSAGES.EMPTY_TEXT}
        />
      );
    }

    const totals = getTotals(data);
    const totalPercent = getPercent(totals.completed, totals.totalReviews);

    return (
      <SectionCard>
        <p className="mb-5 text-sm text-muted-foreground">
          {HR_DASHBOARD_MESSAGES.SUMMARY(totals.totalReviews, totals.completed, totalPercent, totals.late)}
        </p>
        <div className="overflow-x-auto">
          <CompletionTable rows={data} />
        </div>
      </SectionCard>
    );
  };

  return (
    <div>
      <PageHeader title={PAGE_TITLES.HR_HOME} description={HR_DASHBOARD_MESSAGES.DESCRIPTION} />

      <div className="mt-8 max-w-sm">
        <CycleSelect value={cycleId} onChange={setCycleId} />
      </div>

      <div className="mt-6">{renderBody()}</div>
    </div>
  );
};

export default HrDashboardPage;
