import AttendanceCalendar from "./AttendanceCalendar";

const AttendanceOverview = ({ attendance }) => {
  const percentage = Math.min(
    (attendance.visits / attendance.target) * 100,
    100,
  );

  return (
    <section className="grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr] border border-(--gym-line) rounded-xl overflow-hidden bg-(--gym-card)">
      {/* Attendance information */}
      <div className="p-4 sm:p-5 border-b md:border-b-0 md:border-r border-(--gym-line)">
        <p className="text-xs font-bold font-['Barlow'] text-(--gym-label) uppercase tracking-wide">
          Attendance
        </p>
        {/* 
        <h2 className="text-xl sm:text-2xl font-bold font-['Anton'] text-(--gym-text) mt-1.5">
          <span className="text-[#FF503C]">{attendance.visits}</span> VISITS IN{" "}
          {attendance.month.toUpperCase()}
        </h2> */}

        <span className="inline-block text-[11px] sm:text-xs font-medium font-['Barlow'] mt-2 px-2.5 py-1 rounded-full bg-(--gym-surface) text-(--gym-label)">
          Monthly attendance
        </span>

        {/* Check-in */}
        <div className="mt-4">
          <p className="text-xs font-['Barlow'] text-(--gym-subtext)">
            Last check-in
          </p>
        </div>
      </div>

      {/* Calendar */}
      <AttendanceCalendar attendance={attendance} />
    </section>
  );
};

export default AttendanceOverview;
