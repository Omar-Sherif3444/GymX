import { formatDate, formatEGP } from "./membersApi";

const typeLabels = {
  new: "New membership",
  renewal: "Renewal",
  plan_change: "Plan change",
};

// memberships: newest first, from GET /api/members/:id/memberships
const MembershipHistory = ({ memberships }) => (
  <section className="rounded-xl border border-(--gym-line) bg-(--gym-card) p-5">
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-bold">Membership history</h2>
      <span className="text-sm text-(--gym-subtext)">
        {memberships.length} record{memberships.length === 1 ? "" : "s"}
      </span>
    </div>
    {memberships.length === 0 ? (
      <p className="py-6 text-center text-sm text-(--gym-subtext)">No memberships recorded.</p>
    ) : (
      <div className="w-0 min-w-full overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-(--gym-label)">
            <tr className="border-b border-(--gym-line)">
              <th className="py-2 pr-4">Type</th>
              <th className="py-2 pr-4">Plan</th>
              <th className="py-2 pr-4">Period</th>
              <th className="py-2 pr-4">Paid on</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {memberships.map((m) => (
              <tr key={m.id} className="border-b border-(--gym-line) last:border-0">
                <td className="py-3 pr-4">
                  {typeLabels[m.type] ?? m.type}
                  {m.isCurrent && (
                    <span className="ml-2 inline-block rounded-full bg-green-500/15 px-3 py-1 text-xs font-semibold text-green-500">
                      Current
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4">{m.planName}</td>
                <td className="whitespace-nowrap py-3 pr-4 text-(--gym-subtext)">
                  {formatDate(m.startDate)} → {formatDate(m.endDate)}
                </td>
                <td className="whitespace-nowrap py-3 pr-4 text-(--gym-subtext)">
                  {formatDate(m.paymentDate)} · {m.paymentMethod}
                </td>
                <td className="whitespace-nowrap py-3 text-right font-semibold">{formatEGP(m.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);

export default MembershipHistory;
