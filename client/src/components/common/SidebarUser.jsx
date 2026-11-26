import { LogOut } from "lucide-react";

import { ROLE_LABELS, SHELL_MESSAGES } from "@/constants";

import UserAvatar from "./UserAvatar";

const SidebarUser = ({ user, onLogout }) => {
  return (
    <div className="flex items-center gap-3 rounded-[12px] bg-white/[0.04] p-2.5 ring-1 ring-white/[0.06]">
      <UserAvatar fullName={user.fullName} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-nav-active-text">{user.fullName}</p>
        <p className="truncate text-xs text-nav-text/70">{ROLE_LABELS[user.role]}</p>
      </div>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          aria-label={SHELL_MESSAGES.LOG_OUT}
          title={SHELL_MESSAGES.LOG_OUT}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-nav-text/70 transition-colors hover:bg-white/[0.08] hover:text-nav-active-text"
        >
          <LogOut className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

export default SidebarUser;
