import { Skeleton } from "@/components/skeleton";

export function SummarySkeleton({ style, ...props }: React.ComponentProps<typeof Skeleton>) {
  return <Skeleton {...props} style={{ ...style, animationName: "summary-skeleton-pulse" }} />;
}
