import { Users } from "lucide-react";
import { useCallback, useState } from "react";

import ErrorState from "@/components/common/ErrorState";
import PageHeader from "@/components/common/PageHeader";
import ReviewHistoryTable from "@/components/common/ReviewHistoryTable";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import {
  HR_DROPDOWN_LIMIT,
  MANAGER_MESSAGES,
  managerReviewPath,
  ROLE_CHIP_TONES,
  ROLE_LABELS,
  TEAM_MESSAGES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { cn } from "@/lib/utils";
import { listMyTeam } from "@/services/employee.service";
import { getEmployeeHistory } from "@/services/history.service";

const loadTeam = () => {
  return listMyTeam({ page: 1, limit: HR_DROPDOWN_LIMIT });
};

const MemberHistory = ({ member }) => {
  const loadHistory = useCallback(() => getEmployeeHistory(member.id), [member.id]);
  const { data, error, isLoading, reload } = useApiData(loadHistory);

  const renderBody = () => {
    if (isLoading) {
      return <Skeleton className="h-32" />;
    }

    if (error) {
      return <ErrorState error={error} onRetry={reload} />;
    }

    if (data.reviews.length === 0) {
      return <p className="text-sm text-muted-foreground">{TEAM_MESSAGES.HISTORY_EMPTY}</p>;
    }

    return <ReviewHistoryTable reviews={data.reviews} getReviewLink={(review) => managerReviewPath(review.reviewId)} />;
  };

  return <SectionCard title={TEAM_MESSAGES.HISTORY_TITLE(member.fullName)}>{renderBody()}</SectionCard>;
};

const TeamPage = () => {
  const { data, error, isLoading, reload } = useApiData(loadTeam);
  const [selectedMember, setSelectedMember] = useState(null);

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
      return <StateMessage icon={Users} title={TEAM_MESSAGES.EMPTY_TITLE} description={TEAM_MESSAGES.EMPTY_TEXT} />;
    }

    return (
      <div className="flex flex-col gap-6">
        <SectionCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">{TEAM_MESSAGES.NAME_COLUMN}</th>
                  <th className="pb-3 font-medium">{TEAM_MESSAGES.EMAIL_COLUMN}</th>
                  <th className="pb-3 font-medium">{MANAGER_MESSAGES.DEPARTMENT_COLUMN}</th>
                  <th className="pb-3 font-medium">{TEAM_MESSAGES.ROLE_COLUMN}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((member) => {
                  const isSelected = selectedMember && selectedMember.id === member.id;

                  return (
                    <tr key={member.id} className={cn("border-t", isSelected && "bg-band")}>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => setSelectedMember(member)}
                          className="font-medium text-primary hover:underline"
                        >
                          {member.fullName}
                        </button>
                      </td>
                      <td className="py-3 pr-4">{member.email}</td>
                      <td className="py-3 pr-4">
                        {member.department ? member.department.name : MANAGER_MESSAGES.NO_VALUE}
                      </td>
                      <td className="py-3">
                        <StatusChip tone={ROLE_CHIP_TONES[member.role]}>{ROLE_LABELS[member.role]}</StatusChip>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {selectedMember && <MemberHistory key={selectedMember.id} member={selectedMember} />}
      </div>
    );
  };

  return (
    <div>
      <PageHeader title={TEAM_MESSAGES.TITLE} description={TEAM_MESSAGES.DESCRIPTION} />
      <div className="mt-8">{renderBody()}</div>
    </div>
  );
};

export default TeamPage;
