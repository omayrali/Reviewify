export const getInitials = (fullName = "") => {
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  const first = words.at(0) ?? "";
  const last = words.length > 1 ? words.at(-1) : "";

  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
};
