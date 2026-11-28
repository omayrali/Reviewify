import { NAV_ITEMS, ROLE_HOME_ROUTES, SHELL_MESSAGES } from "@/constants";
import { cn } from "@/lib/utils";

import AppLogo from "./AppLogo";
import NavItem from "./NavItem";
import SidebarUser from "./SidebarUser";

const SideNav = ({ role, user, onLogout, onNavigate }) => {
  const sections = NAV_ITEMS[role] ?? [];
  const homePath = ROLE_HOME_ROUTES[role];

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-nav px-3 py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-primary/20 blur-3xl"
      />

      <AppLogo onDark className="relative ml-3 h-8 self-start" />

      <nav aria-label={SHELL_MESSAGES.MAIN_NAVIGATION} className="relative flex flex-1 flex-col">
        {sections.map((section, index) => (
          <div key={section.title} className={cn("flex flex-col gap-0.5", index === 0 ? "mt-9" : "mt-6")}>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-nav-text/45 uppercase">
              {section.title}
            </p>
            {section.items.map((item) => (
              <NavItem key={item.path} {...item} isHome={item.path === homePath} onNavigate={onNavigate} />
            ))}
          </div>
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
