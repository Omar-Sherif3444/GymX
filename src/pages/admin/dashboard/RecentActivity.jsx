import { card, cardLabel } from "./DashboardCard";

const types = { new: "New", renewal: "Renewal", plan_change: "Plan change" };

const RecentActivity = ({ items }) => {
  return (
    <section className={card}>
      <p className={cardLabel}>Recent activity</p>
      <ul className="mt-4 space-y-3 text-xs">
        {items.map((a, i) => (
          <li
            key={i}
            className="border-b border-(--gym-line) pb-3 last:border-0"
          >
            {a.name} · {types[a.type] ?? a.type} · {a.planId}
            <p className="mt-1 text-sub">
              {a.amount} EGP · {a.date}
            </p>
          </li>
        ))}
        {items.length === 0 && <li className="text-sub">No activity yet.</li>}
      </ul>
    </section>
  );
};
export default RecentActivity;
