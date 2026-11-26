import { ROLE_LABELS } from "@/constants";

import UserAvatar from "./UserAvatar";

const SidebarUser = ({ user }) => {
  return (
    <div className="flex items-center gap-3 rounded-band px-3 py-2">
      <UserAvatar fullName={user.fullName} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-nav-active-text">{user.fullName}</p>
        <p className="truncate text-xs text-nav-text">{ROLE_LABELS[user.role]}</p>
      </div>
    </div>
  );
};

export default SidebarUser;
