import { Skeleton } from "@/components/skeleton";

const gradient = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";

export function AuthPageSkeleton() {
  return (
    <main role="status" aria-label="Cargando acceso" className="min-h-dvh bg-white px-4 pb-4 pt-24 lg:px-6 lg:pb-6 lg:pt-13">
      <div aria-hidden="true" className="mx-auto flex min-h-[calc(100dvh-7rem)] max-w-[1600px] flex-col gap-8 lg:grid lg:min-h-[calc(100dvh-4.75rem)] lg:grid-cols-2 lg:gap-6">
        <div className="h-[143px] rounded-[10px] bg-[#ededed] lg:h-auto lg:min-h-[700px]" />
        <div className="flex flex-1 items-center justify-center py-8 lg:px-8">
          <div className="w-full max-w-[440px] space-y-6">
            <Skeleton className={`h-10 w-1/2 rounded-[3px] ${gradient}`} />
            <Skeleton className={`h-4 w-3/5 rounded-[3px] ${gradient}`} />
            {[0, 1].map((index) => (
              <div key={index} className="flex h-14 items-center rounded-[5px] bg-[#ededed] px-4">
                <Skeleton className={`h-4 w-2/5 rounded-[3px] ${gradient}`} />
              </div>
            ))}
            <Skeleton className={`ml-auto h-4 w-2/5 rounded-[3px] ${gradient}`} />
            <Skeleton className={`h-[50px] w-full rounded-[5px] ${gradient}`} />
          </div>
        </div>
      </div>
    </main>
  );
}

export function AuthPendingSkeleton({ label }: { label: string }) {
  return (
    <span role="status" aria-label={label} className="flex items-center justify-center gap-3">
      <Skeleton aria-hidden="true" className={`h-3 w-14 rounded-[2px] ${gradient}`} />
      <span>{label}</span>
    </span>
  );
}
