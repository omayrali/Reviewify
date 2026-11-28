import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

const BackLink = ({ to, children }) => {
  return (
    <Link
      to={to}
      className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  );
};

export default BackLink;
