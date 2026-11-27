import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const NavItem = ({ label, path, icon: Icon, isHome, onNavigate }) => {
  return (
    <NavLink
      to={path}
      end={isHome}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-10 items-center gap-3 rounded-band px-3 text-sm transition-colors",
          isActive
            ? "bg-white/[0.07] font-medium text-nav-active-text"
            : "text-nav-text/80 hover:bg-white/4 hover:text-nav-active-text",
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              "size-4.5 shrink-0 transition-colors",
              isActive ? "text-cycle-label" : "text-nav-text/70 group-hover:text-nav-active-text",
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="truncate">{label}</span>
        </>
      )}
    </NavLink>
  );
};

export default NavItem;
