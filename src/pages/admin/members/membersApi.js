import { apiFetch } from "../../../api/api";

// Members API for the admin "Members" module.
// Every export returns a Promise, so the pages already handle loading/errors.
// Requests go to the backend routes in routes/members/admin_member.route.js
// (mounted on /api/members), which need an admin JWT.

/**
 * @typedef {{ id: string, date: string, amount: number, method: string, description: string }} Payment
 * @typedef {{ date: string, checkIn: string, checkOut: string | null }} Visit
 * @typedef {{
 *   _id: string, id: string, name: string, phone: string, email: string,
 *   dateOfBirth: string, gender: "Male" | "Female", photo: string | null,
 *   planId: string, startDate: string, endDate: string, joinDate: string,
 *   frozenUntil: string | null, notes: string,
 *   payments: Payment[], attendance?: Visit[]
 * }} Member
 * @typedef {{
 *   id: string, type: "new" | "renewal" | "plan_change", planId: string, planName: string,
 *   amount: number, paymentMethod: string, paymentDate: string,
 *   startDate: string, endDate: string, frozenUntil: string | null, isCurrent: boolean
 * }} MembershipRecord
 * All dates are local "YYYY-MM-DD" strings.
 */

export const PLANS = [
  { id: "monthly", name: "Monthly", months: 1, price: 600 },
  { id: "quarterly", name: "3-Month", months: 3, price: 1500 },
  { id: "semiannual", name: "6-Month", months: 6, price: 2700 },
  { id: "annual", name: "Annual", months: 12, price: 4800 },
];

export const PAYMENT_METHODS = ["Cash", "Card", "InstaPay", "Vodafone Cash"];

export const getPlan = (id) => PLANS.find((p) => p.id === id);

// ---- date + format helpers -------------------------------------------------

const DAY = 86400000;
const parse = (iso) => new Date(`${iso}T00:00`);
const toISO = (date) => date.toLocaleDateString("en-CA");

export const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

export const addDays = (iso, n) => {
  const d = parse(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

// Clamps to the month's last day: Jan 31 + 1 month = Feb 28, not Mar 3.
export const addMonths = (iso, n) => {
  const d = parse(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return toISO(d);
};

export const daysBetween = (from, to) => Math.round((parse(to) - parse(from)) / DAY);

export const formatDate = (iso) =>
  iso ? parse(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const formatEGP = (amount) => `${amount.toLocaleString("en-US")} EGP`;

export const STATUS_TABS = ["All", "Active", "Expiring", "Expired", "Frozen"];

/** Active | Expiring (≤ 7 days left) | Expired | Frozen */
export const getStatus = (member) => {
  const today = todayISO();
  if (!member.endDate) return "Expired";
  if (member.frozenUntil && member.frozenUntil > today) return "Frozen";
  if (member.endDate < today) return "Expired";
  if (daysBetween(today, member.endDate) <= 7) return "Expiring";
  return "Active";
};

// ---- API ---------------------------------------------------------------------

const request = (path = "", options = {}) => apiFetch(`/api/members${path}`, options);

const memberPath = (id, rest = "") => `/${encodeURIComponent(id)}${rest}`;

/** GET /api/members — getAllMembers */
export const getMembers = () => request();

/** GET /api/members/:id — getMemberById */
export const getMember = (id) => request(memberPath(id));

/** GET /api/members/:id/details — getMemberDetails (member + attendance) */
export const getMemberDetails = (id) => request(memberPath(id, "/details"));

/** POST /api/members — createMember (multipart, the photo is optional) */
export const createMember = (data) => {
  const body = new FormData();
  ["name", "phone", "email", "dateOfBirth", "gender", "planId", "startDate", "paymentMethod", "notes"].forEach((key) =>
    body.append(key, (data[key] ?? "").toString().trim()),
  );
  if (data.photo) body.append("photo", data.photo);
  return request("", { method: "POST", body });
};

/** PATCH /api/members/:id — updateMember */
export const updateMember = (id, { name, phone, email, notes }) =>
  request(memberPath(id), {
    method: "PATCH",
    body: { name: name.trim(), phone: phone.trim(), email: email.trim(), notes: notes.trim() },
  });

/** GET /api/members/:id/memberships — getMembershipHistory (newest first) */
export const getMembershipHistory = (id) => request(memberPath(id, "/memberships"));

/** POST /api/members/:id/memberships  { planId, paymentMethod, startDate } — createMembership
 *  Only for a member without an active membership. */
export const createMembership = (id, { planId, paymentMethod, startDate }) =>
  request(memberPath(id, "/memberships"), { method: "POST", body: { planId, paymentMethod, startDate } });

/** POST /api/members/:id/renew  { planId, paymentMethod } — renewMembership
 *  Adds the plan's duration to the current end date, or starts a new period today if expired. */
export const renewMembership = (id, { planId, paymentMethod }) =>
  request(memberPath(id, "/renew"), { method: "POST", body: { planId, paymentMethod } });

/** POST /api/members/:id/freeze  { days } — freezeMembership: pauses the membership and extends the end date. */
export const freezeMembership = (id, days) => request(memberPath(id, "/freeze"), { method: "POST", body: { days } });

/** POST /api/members/:id/unfreeze — unfreezeMembership: gives back the unused frozen days. */
export const unfreezeMembership = (id) => request(memberPath(id, "/unfreeze"), { method: "POST" });

/** POST /api/members/:id/change-plan  { planId, paymentMethod } — changeMembershipPlan
 *  Keeps the start date, moves the end date by the difference in months and charges the price difference. */
export const changeMembershipPlan = (id, { planId, paymentMethod }) =>
  request(memberPath(id, "/change-plan"), { method: "POST", body: { planId, paymentMethod } });
