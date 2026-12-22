import { SummarySkeleton } from "./summary-skeleton";

const gradient = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";

export function CartOrderSkeleton() {
  return (
    <div role="status" aria-label="Cargando pedido" className="divide-y divide-black/10">
      {Array.from({ length: 2 }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex gap-3 py-5 sm:gap-5">
          <div className="h-20 w-20 shrink-0 rounded-[5px] bg-[#ededed] sm:h-28 sm:w-28" />
          <div className="flex flex-1 items-start justify-between gap-4 pt-1">
            <div className="flex-1 space-y-3">
              <SummarySkeleton className={`h-4 w-3/5 rounded-[3px] ${gradient}`} />
              <SummarySkeleton className={`h-4 w-1/3 rounded-[3px] ${gradient}`} />
              <SummarySkeleton className={`h-9 w-28 rounded-full ${gradient}`} />
            </div>
            <SummarySkeleton className={`h-4 w-16 rounded-[3px] ${gradient}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CartCheckoutSkeleton() {
  return (
    <div role="status" aria-label="Cargando datos del pedido" className="space-y-7">
      {[0, 1].map((section) => (
        <div key={section} aria-hidden="true" className="space-y-2">
          <SummarySkeleton className={`mb-4 h-5 w-32 rounded-[3px] ${gradient}`} />
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex h-14 items-center rounded-[5px] bg-[#ededed] px-4">
              <SummarySkeleton className={`h-4 w-2/5 rounded-[3px] ${gradient}`} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
