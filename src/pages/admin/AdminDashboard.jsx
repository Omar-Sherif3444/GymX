import { useCallback, useEffect, useState } from "react";
import { useMachinesData } from "../../context/MachinesContext";
import { apiFetch } from "../../api/api";
import { useCheckInsData } from "../../context/CheckInsContext";
import useDashboardStats from "./dashboard/useDashboardStats";
import DashboardTable from "./dashboard/DashboardTable";
import NeedsAttention from "./dashboard/NeedsAttention";
import MachinesStatus from "./dashboard/MachinesStatus";
import RecentActivity from "./dashboard/RecentActivity";
import AttendanceChart from "./dashboard/AttendanceChart";
import LoadState from "./members/LoadState";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [hours, setHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { machines } = useMachinesData();
  const { checkIns } = useCheckInsData();
  const { expiring, underMaintenance, rejected, cards } = useDashboardStats(
    stats,
    machines,
    checkIns,
  );

  const loadStats = useCallback(() => {
    setLoading(true);
    setError(null);
    const today = new Date().toLocaleDateString("en-CA");
    Promise.all([
      apiFetch("/api/admin"),
      apiFetch(`/api/reports/attendance?startDate=${today}&endDate=${today}`),
    ])
      .then(([admin, attendance]) => {
        setStats(admin);
        setHours(attendance.hours);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading || error) {
    return (
      <div className="md:p-8">
        <h1 className="font-[Anton] text-4xl mb-5">DASHBOARD</h1>
        <LoadState
          error={error ? error.message || "Couldn't load members." : null}
          onRetry={loadStats}
        />
      </div>
    );
  }

  return (
    <div className="md:p-8">
      <h1 className="font-[Anton] text-4xl mb-5">DASHBOARD</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
        {cards.map((c) => (
          <div
            className=" border border-line p-4 rounded-lg bg-card "
            key={c.label}
          >
            <p className="stat-title text-label font-bold">{c.label}</p>
            <p className=" font-[Anton] mt-4 text-3xl ">{c.value}</p>
            <p className={`text-xs mt-1 ${c.infoColor}`}>{c.info}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-4 items-start mt-3">
        <div className="min-w-0 space-y-6">
          <DashboardTable details={stats.inGymNow} />
          <AttendanceChart hours={hours} />
        </div>
        <div className="min-w-0 space-y-6 mt-3">
          <NeedsAttention
            expiring={expiring}
            underMaintenance={underMaintenance}
            rejected={rejected}
          />
          <RecentActivity items={stats.recentActivity} />
          <MachinesStatus machines={machines} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
