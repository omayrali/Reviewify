import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { HISTORY_MESSAGES } from "@/constants";

const ReviewHistorySearch = ({ value, onChange }) => {
  return (
    <div className="relative max-w-sm">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={HISTORY_MESSAGES.SEARCH_PLACEHOLDER}
        aria-label={HISTORY_MESSAGES.SEARCH_LABEL}
        className="h-12 rounded-band border-input bg-card pl-11 text-[15px]"
      />
    </div>
  );
};

export default ReviewHistorySearch;
