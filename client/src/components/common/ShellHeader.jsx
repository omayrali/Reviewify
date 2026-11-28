import { CalendarDays, ChevronRight } from "lucide-react";
import { useLocation } from "react-router-dom";

import { NAV_ITEMS, PAGE_TITLES, ROLE_LABELS, ROLE_SETTINGS_ROUTES, SHELL_MESSAGES } from "@/constants";
import { formatLongDate } from "@/utils/date.util";

const findCurrentItem = (items, pathname) => {
  const itemsByLongestPath = [...items].sort((first, second) => second.path.length - first.path.length);

  return itemsByLongestPath.find((item) => pathname === item.path || pathname.startsWith(`${item.path}/`));
};

const ShellHeader = ({ role }) => {
  const { pathname } = useLocation();
  const sections = NAV_ITEMS[role] ?? [];
  const items = sections.flatMap((section) => section.items);
  const currentItem = findCurrentItem(items, pathname);
  const isSettingsPage = pathname === ROLE_SETTINGS_ROUTES[role];
  const currentLabel = isSettingsPage ? PAGE_TITLES.SETTINGS : currentItem?.label;

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
      <nav aria-label={SHELL_MESSAGES.BREADCRUMB}>
        <ol className="flex items-center gap-1.5 text-sm">
          <li className="text-muted-foreground">{ROLE_LABELS[role]}</li>
          {currentLabel && (
            <>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-muted-foreground/60" strokeWidth={2} />
              </li>
              <li aria-current="page" className="font-medium text-foreground">
                {currentLabel}
              </li>
            </>
          )}
        </ol>
      </nav>

      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="size-4" strokeWidth={1.75} aria-hidden="true" />
        {formatLongDate(new Date())}
      </p>
    </div>
  );
};

export default ShellHeader;
