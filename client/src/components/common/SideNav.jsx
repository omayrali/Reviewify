import { NAV_ITEMS, SHELL_MESSAGES } from "@/constants";

import AppLogo from "./AppLogo";
import NavItem from "./NavItem";
import SidebarUser from "./SidebarUser";

const SideNav = ({ role, user, onLogout, onNavigate }) => {
  const items = NAV_ITEMS[role] ?? [];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-nav px-3 py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-primary/20 blur-3xl"
      />

      <AppLogo onDark className="relative ml-3 h-8 self-start" />

      <p className="relative mt-9 mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-nav-text/45 uppercase">
        {SHELL_MESSAGES.MENU}
      </p>

      <nav aria-label={SHELL_MESSAGES.MAIN_NAVIGATION} className="relative flex flex-1 flex-col gap-0.5">
        {items.map((item, index) => (
          <NavItem key={item.path} {...item} isHome={index === 0} onNavigate={onNavigate} />
        ))}
      </nav>

      {user && (
        <div className="relative mt-4">
          <SidebarUser user={user} onLogout={onLogout} onNavigate={onNavigate} />
        </div>
      )}
    </div>
  );
};

export default SideNav;
