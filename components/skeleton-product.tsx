import { Skeleton as LoadingSkeleton } from "@/components/skeleton";
import { Diamond } from "@/components/diamond";

type ProductCardSkeletonProps = {
  className?: string;
};

const ProductCardSkeleton = ({ className }: ProductCardSkeletonProps) => {
  return (
    <div
      className={[
        "relative aspect-square w-full overflow-hidden rounded-[5px] bg-[#ededed]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      <LoadingSkeleton className="absolute right-3 top-3 size-5 rounded-[3px] bg-gradient-to-r from-[#c5c5c5] to-[#d9d9d9] motion-reduce:!animate-none" />
      <div className="absolute bottom-3 left-3 w-1/2 space-y-1 sm:bottom-4 sm:left-4">
        <LoadingSkeleton className="h-3 w-4/5 rounded-[2px] bg-gradient-to-r from-[#bdbdbd] to-[#d1d1d1] motion-reduce:!animate-none" />
        <LoadingSkeleton className="h-3 w-3/5 rounded-[2px] bg-gradient-to-r from-[#bdbdbd] to-[#d1d1d1] motion-reduce:!animate-none" />
      </div>
      <LoadingSkeleton className="absolute bottom-3 right-3 size-9 rounded-full bg-gradient-to-r from-[#c5c5c5] to-[#d9d9d9] motion-reduce:!animate-none sm:bottom-4 sm:right-4" />
    </div>
  );
};

const placeholder = "bg-gradient-to-r from-[#bdbdbd] to-[#d3d3d3] motion-reduce:!animate-none";

const ProductDetailSkeleton = () => {
  return (
    <div role="status" aria-label="Cargando producto" className="mx-auto w-full max-w-[1490px] px-4 pt-28 sm:px-8 lg:pt-44">
      <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[minmax(0,800px)_minmax(0,570px)] lg:gap-16 xl:gap-24">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[15px] bg-[#ededed]">
            <Diamond aria-hidden="true" className="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 text-[#454545] motion-reduce:[&_rect]:animate-none" />
            <LoadingSkeleton className={`absolute bottom-5 right-5 size-12 rounded-full ${placeholder}`} />
          </div>
          <div className="mt-5 flex gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <LoadingSkeleton key={index} className={`size-16 rounded-[3px] sm:size-20 ${placeholder}`} />
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex items-start justify-between">
            <LoadingSkeleton className={`h-6 w-36 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`size-6 rounded-[3px] ${placeholder}`} />
          </div>
          <div className="mt-8 space-y-3">
            <LoadingSkeleton className={`h-12 w-1/2 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`h-7 w-[22%] rounded-[3px] ${placeholder}`} />
          </div>
          <div className="mt-10 space-y-2">
            <LoadingSkeleton className={`h-5 w-2/3 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`h-5 w-1/3 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`h-5 w-[28%] rounded-[3px] ${placeholder}`} />
          </div>
          <div className="mt-10 space-y-3">
            <LoadingSkeleton className={`h-5 w-20 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`size-16 rounded-[3px] ${placeholder}`} />
          </div>
          <div className="mt-16 flex items-center gap-8 lg:mt-32">
            <LoadingSkeleton className={`h-8 w-1/4 rounded-[3px] ${placeholder}`} />
            <LoadingSkeleton className={`h-14 flex-1 rounded-[3px] ${placeholder}`} />
          </div>
          <div className="mt-16 space-y-0 lg:mt-32">
            {[0, 1].map((index) => (
              <div key={index} className="border-t border-black/20 py-5 last:border-b">
                <LoadingSkeleton className={`h-5 w-full rounded-[3px] ${placeholder}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <section aria-hidden="true" className="pt-24 lg:pt-32">
        <LoadingSkeleton className={`h-10 w-64 rounded-[3px] ${placeholder}`} />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)}
        </div>
      </section>
    </div>
  );
};

export { ProductCardSkeleton, ProductDetailSkeleton };
export default ProductDetailSkeleton;
