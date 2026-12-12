import { useEffect, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from "recharts";
import { apiFetch } from "../../api/api";
import { card, cardLabel } from "./dashboard/DashboardCard";

const toText = (date) => date.toLocaleDateString("en-CA");

const Reports = () => {
  const now = new Date();
  const [startDate, setStartDate] = useState(
    toText(new Date(now.getFullYear(), now.getMonth(), 1)),
  );
  const [endDate, setEndDate] = useState(toText(now));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    const query = `?startDate=${startDate}&endDate=${endDate}`;

    setLoading(true);

    Promise.all([
      apiFetch(`/api/reports/revenue${query}`),
      apiFetch(`/api/reports/attendance${query}`),
      apiFetch(`/api/reports/membership${query}`),
      apiFetch(`/api/reports/leads${query}`),
    ])
      .then(([revenue, attendance, membership, leads]) => {
        if (ignore) return;
        setReport({ revenue, attendance, membership, leads });
        setError(null);
      })
      .catch((e) => {
        if (!ignore) setError(e.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [startDate, endDate]);

  const cards = report
    ? [
        {
          label: "Revenue",
          value: `EGP ${report.revenue.totalRevenue.toLocaleString("en-US")}`,
        },
        { label: "Attendance", value: report.attendance.totalCheckIns },
        {
          label: "Renewal rate",
          value: `${report.membership.renewalRate}%`,
          note: `${report.membership.expiringSoon} expiring in the next 7 days`,
        },
        {
          label: "Lead conversion",
          value: `${report.leads.conversionRate}%`,
          note: `${report.leads.converted} members acquired`,
        },
      ]
    : [];

  return (
    <div className="space-y-6 md:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-normal">REPORTS</h1>
          <p className="ml-1 text-xs text-sub">
            View your analytics and reports here.
          </p>
        </div>

        <div className="flex gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input input-sm border-line"
          />
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input input-sm border-line"
          />
        </div>
      </div>

      {loading && <p className="text-sub">Loading reports…</p>}
      {error && <p className="text-sub">{error}</p>}

      {report && !error && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <div key={c.label} className={card}>
                <p className={cardLabel}>{c.label}</p>
                <p className="font-display mt-4 text-4xl">{c.value}</p>
                <p className="mt-2 text-xs text-sub">{c.note}</p>
              </div>
            ))}
          </div>

          <div className={`${card} mt-4`}>
            <p className={cardLabel}>Revenue per day</p>
            <div className="mt-4">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={report.revenue.days}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(d) => d.slice(5)}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--sub)", fontSize: 10 }}
                  />
                  <Tooltip
                    cursor={{ fill: "transparent" }}
                    formatter={(v) => [
                      `EGP ${v.toLocaleString("en-US")}`,
                      "Revenue",
                    ]}
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--line)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="amount" fill="#ff5a1f" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
