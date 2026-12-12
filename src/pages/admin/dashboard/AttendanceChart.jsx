import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from "recharts";
import { card, cardLabel } from "./DashboardCard";

const AttendanceChart = ({ hours }) => (
  <section className={card}>
    <p className={cardLabel}>Today's attendance by hour</p>
    <div className="mt-4">
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={hours}>
          <XAxis
            dataKey="hour"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--sub)", fontSize: 10 }}
          />
          <Tooltip
            cursor={{ fill: "transparent" }}
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--line)",
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          <Bar dataKey="visits" fill="#ff5a1f" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </section>
);

export default AttendanceChart;
