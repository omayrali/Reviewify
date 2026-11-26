import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const getNavItemClasses = ({ isActive }) => {
  return cn(
    "flex h-10 items-center gap-3 rounded-band border px-3 text-sm transition-colors",
    isActive
      ? "border-nav-active-border bg-nav-active text-nav-active-text"
      : "border-transparent text-nav-text hover:bg-white/5 hover:text-nav-active-text",
  );
};

const NavItem = ({ label, path, icon: Icon, isHome, onNavigate }) => {
  return (
    <NavLink to={path} end={isHome} className={getNavItemClasses} onClick={onNavigate}>
      <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="truncate">{label}</span>
    </NavLink>
  );
};

export default NavItem;
