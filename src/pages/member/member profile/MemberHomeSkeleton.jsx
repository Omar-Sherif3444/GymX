const Bar = ({ className = "" }) => (
  <div className={`animate-pulse rounded bg-(--gym-subtext)/20 ${className}`} />
);

const Card = ({ className = "", children }) => (
  <div
    className={`rounded-xl border border-(--gym-line) bg-(--gym-card) p-5 sm:p-6 ${className}`}
  >
    {children}
  </div>
);

const MemberHomeSkeleton = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading your dashboard"
      className="min-h-screen w-full px-4 py-6 sm:px-6 lg:px-8 xl:px-10"
    >
      <div className="w-full max-w-none space-y-4">
        {/* Profile header */}
        <div className="space-y-4">
          <div className="h-28 animate-pulse rounded-xl bg-(--gym-subtext)/15 sm:h-36" />
          <div className="flex items-center justify-between gap-4 px-3">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 animate-pulse rounded-full bg-(--gym-subtext)/20" />
              <div className="space-y-2">
                <Bar className="h-6 w-44" />
                <Bar className="h-3 w-56" />
              </div>
            </div>
            <div className="flex gap-2">
              <Bar className="h-10 w-36 rounded-md" />
              <Bar className="h-10 w-20 rounded-md" />
            </div>
          </div>
        </div>

        {/* Attendance */}
        <Card>
          <Bar className="h-3 w-32" />
          <Bar className="mt-4 h-8 w-48" />
          <Bar className="mt-6 h-24 w-full" />
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <Card key={i}>
              <Bar className="h-8 w-20" />
              <Bar className="mt-3 h-3 w-32" />
            </Card>
          ))}
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2.2fr_1fr]">
          <Card>
            <Bar className="h-3 w-28" />
            <Bar className="mt-3 mb-6 h-7 w-40" />
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <Bar key={i} className="h-11 w-full rounded-md" />
              ))}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <Bar className="h-3 w-24" />
              <Bar className="mt-4 h-7 w-32" />
              <Bar className="mt-6 h-3 w-full" />
              <Bar className="mt-4 h-10 w-full rounded-md" />
            </Card>
            <Card>
              <Bar className="h-3 w-28" />
              {[1, 2, 3].map((i) => (
                <Bar key={i} className="mt-4 h-10 w-full" />
              ))}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberHomeSkeleton;
