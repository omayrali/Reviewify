import { ROLE_LABELS, SHELL_MESSAGES } from "@/constants";

import UserAvatar from "./UserAvatar";

const SecondaryPanel = ({ user, children }) => {
  return (
    <section aria-label={SHELL_MESSAGES.SIDE_PANEL} className="flex h-full flex-col bg-panel px-4 py-6">
      {user && (
        <div className="flex items-center gap-3 px-2">
          <UserAvatar fullName={user.fullName} className="size-11" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{user.fullName}</p>
            <p className="text-sm text-muted-foreground">{ROLE_LABELS[user.role]}</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex-1 overflow-y-auto">{children}</div>
    </section>
  );
};

export default SecondaryPanel;
