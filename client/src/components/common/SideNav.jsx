import { LogOut } from "lucide-react";

import { NAV_ITEMS, SHELL_MESSAGES } from "@/constants";

import AppLogo from "./AppLogo";
import NavItem from "./NavItem";

const SideNav = ({ role, onLogout, onNavigate }) => {
  const items = NAV_ITEMS[role] ?? [];

  return (
    <div className="flex h-full flex-col bg-nav px-3 py-5">
      <AppLogo />

      <nav aria-label={SHELL_MESSAGES.MAIN_NAVIGATION} className="mt-8 flex flex-1 flex-col gap-1">
        {items.map((item, index) => (
          <NavItem key={item.path} {...item} isHome={index === 0} onNavigate={onNavigate} />
        ))}
      </nav>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="flex h-10 items-center gap-3 rounded-band px-3 text-sm text-nav-text transition-colors hover:bg-white/5 hover:text-nav-active-text"
        >
          <LogOut className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
          {SHELL_MESSAGES.LOG_OUT}
        </button>
      )}
    </div>
  );
};

export default SideNav;
