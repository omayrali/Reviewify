import { CYCLE_STATUS, HR_DASHBOARD_MESSAGES, HR_DROPDOWN_LIMIT } from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { listCycles } from "@/services/cycle.service";

const SELECT_CLASS = "h-12 w-full rounded-band border border-input bg-card px-3.5 text-[15px]";

const loadCycles = async () => {
  const cycles = await listCycles({ page: 1, limit: HR_DROPDOWN_LIMIT });

  const shownCycles = cycles.items.filter(
    (cycle) => cycle.status === CYCLE_STATUS.ACTIVE || cycle.status === CYCLE_STATUS.CLOSED,
  );

  return shownCycles.sort((first, second) => new Date(second.startDate) - new Date(first.startDate));
};

const CycleSelect = ({ value, onChange }) => {
  const cycles = useApiData(loadCycles);

  const cycleOptions = cycles.data ? cycles.data : [];

  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={HR_DASHBOARD_MESSAGES.CYCLE_FILTER}
      className={SELECT_CLASS}
    >
      <option value="">{HR_DASHBOARD_MESSAGES.ACTIVE_CYCLE}</option>
      {cycleOptions.map((cycle) => (
        <option key={cycle.id} value={cycle.id}>
          {cycle.name}
        </option>
      ))}
    </select>
  );
};

export default CycleSelect;
