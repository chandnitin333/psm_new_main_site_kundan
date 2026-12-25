import { Sk, SkLines } from './Skeleton';

/** Shown while a page's code is loading (code splitting) — never a blank screen. */
const PageSkeleton = ({ full = false }: { full?: boolean }) => (
  <div className={`${full ? 'min-h-screen p-6' : 'py-6'} psm-page-enter`} aria-busy="true" aria-label="लोड होत आहे">
    <Sk className="mb-3 h-7 w-56" />
    <Sk className="mb-6 h-4 w-80 max-w-full" />
    <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
          <Sk className="mb-3 h-9 w-9 rounded-lg" />
          <Sk className="mb-2 h-4 w-24" />
          <Sk className="h-6 w-16" />
        </div>
      ))}
    </div>
    <div className="rounded-xl border border-gray-100 p-4 dark:border-gray-700">
      <SkLines lines={6} />
    </div>
  </div>
);

export default PageSkeleton;
