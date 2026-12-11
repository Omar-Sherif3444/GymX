import { useCallback, useState } from "react";
import { LuScanLine } from "react-icons/lu";
import { useCheckInsData } from "../../context/CheckInsContext";
import { checkInMembers, gymCapacity } from "../../context/checkInsData";
import { getPlan } from "./members/membersApi";
import Toast from "./members/Toast";
import ScanResult from "./checkin/ScanResult";
import OccupancyMeter from "./checkin/OccupancyMeter";
import RecentCheckIns from "./checkin/RecentCheckIns";

const inputClass =
  "h-12 w-full rounded-md border border-(--gym-line) bg-(--gym-card) px-4 text-sm text-(--gym-text) outline-none focus:border-[#FF542E]";

const now = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

const MAX_MATCHES = 8;

const withoutSpaces = (text) => text.replace(/\s/g, "");

const CheckIn = () => {
  const {
    checkIns,
    setCheckIns,
    checkInsLoading,
    checkInsError,
    retryCheckIns,
    members,
    membersLoading,
    membersError,
    retryMembers,
    checkInMember,
    checkOutMember,
  } = useCheckInsData();
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  // "check-in", or the id of the visit being checked out. One request at a time.
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [result, setResult] = useState({
    state: "ready",
    message: "Scan a member QR code or check in manually.",
  });

  const closeToast = useCallback(() => setToast(""), []);

  const insideIds = checkIns
    .filter((c) => c.status === "Success" && !c.checkedOut)
    .map((c) => c.memberId);

  const checkIn = (member, method, note = "") => {
    let status = "Success";
    let state = "success";
    let message = `${member?.name} · ${member?.plan} plan`;

    if (!member) {
      [status, state, message] = [
        "Invalid",
        "invalid",
        "This code doesn't match any member.",
      ];
    } else if (member.status === "Expired") {
      [status, state, message] = [
        "Expired",
        "expired",
        `${member.name}'s membership has expired. Renew before entry.`,
      ];
    } else if (insideIds.includes(member.id)) {
      setResult({
        state: "invalid",
        message: `${member.name} is already checked in.`,
      });
      return;
    }

    setCheckIns([
      {
        id: Date.now(),
        memberId: member?.id ?? null,
        name: member?.name ?? "Unknown code",
        time: now(),
        method,
        status,
        note,
      },
      ...checkIns,
    ]);
    setResult({ state, message });
  };

  const handleScan = (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    checkIn(
      checkInMembers.find(
        (m) => m.code.toLowerCase() === code.trim().toLowerCase(),
      ),
      "QR",
    );
    setCode("");
  };

  const handleManual = async (e) => {
    e.preventDefault();
    if (!selected || busy) return;
    setError("");

    setBusy("check-in");
    try {
      await checkInMember(selected._id);
      const plan = getPlan(selected.planId)?.name;
      setResult({
        state: "success",
        message: plan ? `${selected.name} · ${plan} plan` : selected.name,
      });
      setSelected(null);
      setSearch("");
    } catch (err) {
      if (err.alreadyInside)
        setResult({
          state: "invalid",
          message: `${selected.name} is already checked in.`,
        });
      else setError(`Couldn't check in ${selected.name}: ${err.message}`);
    } finally {
      setBusy(null);
    }
  };

  const handleCheckOut = async (visit) => {
    setError("");
    setBusy(visit.id);
    try {
      await checkOutMember(visit.memberId);
      setToast(`${visit.name} was checked out.`);
    } catch (err) {
      setError(`Couldn't check out ${visit.name}: ${err.message}`);
    } finally {
      setBusy(null);
    }
  };

  const text = search.trim().toLowerCase();
  const matches = text
    ? members
        .filter(
          (m) =>
            m.name.toLowerCase().includes(text) ||
            m.id.toLowerCase().includes(text) ||
            withoutSpaces(m.phone).includes(withoutSpaces(text)),
        )
        .slice(0, MAX_MATCHES)
    : [];

  return (
    <div className="md:p-8">
      <h1 className="mb-6 font-[Anton] text-3xl uppercase sm:text-4xl">
        Check-in
      </h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Scanner */}
          <form
            onSubmit={handleScan}
            className="rounded-md border border-(--gym-line) bg-(--gym-card) p-4"
          >
            <div className="mx-auto mb-4 flex aspect-square w-full max-w-64 items-center justify-center rounded-md border-2 border-dashed border-[#FF542E]/60 bg-(--gym-surface)">
              <LuScanLine className="text-6xl text-[#FF542E]" />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Member code, e.g. GX-1001"
                className={inputClass}
              />
              <button className="h-12 shrink-0 rounded-md bg-[#FF542E] px-6 text-sm font-semibold text-white hover:opacity-90">
                Scan
              </button>
            </div>
          </form>

          <ScanResult result={result} />
          {error && (
            <p role="alert" className="rounded-md bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </p>
          )}
          <form
            onSubmit={handleManual}
            className="space-y-3 rounded-md border border-(--gym-line) bg-(--gym-card) p-4"
          >
            <p className="text-xs font-semibold uppercase text-(--gym-label)">
              Manual check-in
            </p>
            <div className="relative">
              <input
                value={selected ? selected.name : search}
                onChange={(e) => {
                  setSelected(null);
                  setSearch(e.target.value);
                }}
                disabled={membersLoading || Boolean(membersError) || busy === "check-in"}
                placeholder={membersLoading ? "Loading members…" : "Search member by name, phone or code"}
                aria-label="Search member by name, phone or code"
                className={`${inputClass} disabled:opacity-60`}
              />
              {!selected && matches.length > 0 && (
                <ul className="absolute z-10 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-(--gym-line) bg-(--gym-card) shadow-lg">
                  {matches.map((m) => (
                    <li key={m._id}>
                      <button
                        type="button"
                        onClick={() => setSelected(m)}
                        className="flex w-full justify-between gap-3 px-4 py-3 text-left text-sm hover:bg-(--gym-surface)"
                      >
                        <span>{m.name}</span>
                        <span className="shrink-0 text-(--gym-subtext)">{m.phone}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {membersError && !membersLoading && (
              <p role="alert" className="text-sm text-red-500">
                Couldn't load members: {membersError}{" "}
                <button type="button" onClick={retryMembers} className="font-semibold underline">
                  Try again
                </button>
              </p>
            )}
            {!membersLoading && !membersError && members.length === 0 && (
              <p className="text-sm text-(--gym-subtext)">There are no members yet.</p>
            )}
            {text && !selected && members.length > 0 && matches.length === 0 && (
              <p className="text-sm text-(--gym-subtext)">No members match your search.</p>
            )}
            <button
              disabled={!selected || checkInsLoading || Boolean(busy)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-md border border-(--gym-line) px-6 text-sm font-semibold hover:border-[#FF542E] disabled:opacity-50 sm:w-auto"
            >
              {busy === "check-in" && <span className="loading loading-spinner loading-xs" />}
              Check in manually
            </button>
          </form>
        </div>

        <div className="space-y-6">
          {!checkInsLoading && !checkInsError && (
            <OccupancyMeter inside={insideIds.length} capacity={gymCapacity} />
          )}
          <RecentCheckIns
            checkIns={checkIns}
            loading={checkInsLoading}
            error={checkInsError}
            onRetry={retryCheckIns}
            busy={busy}
            onCheckOut={handleCheckOut}
          />
        </div>
      </div>
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
};

export default CheckIn;
