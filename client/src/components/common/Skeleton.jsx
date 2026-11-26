import { cn } from "@/lib/utils";

const Skeleton = ({ className }) => {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-band bg-muted", className)} />;
};

export default Skeleton;
