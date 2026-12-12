import { gymCapacity } from "../../../context/checkInsData";
import { insideNow } from "./InGymAndCheckIn";

const useDashboardStats = (stats, machines, checkIns) => {
  const expiring = stats?.cards.expiringSoon ?? 0;
  const newMembers = stats?.cards.newMembers ?? 0;

  const underMaintenance = machines.filter(
    (m) => m.state === "under maintenance",
  ).length;

  const inside = insideNow(checkIns);

  const rejected = checkIns.filter((c) => c.status !== "Success").length;

  const successfulCheckIns = checkIns.filter(
    (c) => c.status === "Success",
  ).length;

  const cards = [
    {
      label: "In The Gym Now",
      value: `${inside.length} / ${gymCapacity}`,
      info: `${Math.round((inside.length / gymCapacity) * 100)}% full`,
      infoColor: "text-(--gym-subtext)",
    },
    {
      label: "Check-Ins Today",
      value: successfulCheckIns,
    },
    {
      label: "Expiring",
      value: expiring,
      info: "Expires within 7 days",
      infoColor: "text-yellow-400",
    },
    {
      label: "New Members",
      value: newMembers,
      info: "Last 30 days",
      infoColor: "text-(--gym-subtext)",
    },
    {
      label: "Maintenance",
      value: underMaintenance,
      info: "In Maintenance",
      infoColor: "text-(--gym-subtext)",
    },
    {
      label: "Revenue - EGP",
      value: (stats?.cards.revenue ?? 0).toLocaleString("en-US"),
      info: "Last 30 days",
      infoColor: "text-(--gym-subtext)",
    },
  ];

  return {
    expiring,
    underMaintenance,
    inside,
    rejected,
    cards,
  };
};

export default useDashboardStats;
