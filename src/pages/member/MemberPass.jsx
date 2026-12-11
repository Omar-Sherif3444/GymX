import { useEffect, useState } from "react";
import { FiSun } from "react-icons/fi";
import { useTheme } from "../../context/ThemeContext";
import QrPreview from "../admin/members/QrPreview";
import { apiFetch } from "../../api/api";

// TEMPORARY sample data. Replace it with your real member, gym and plan values.
const PASS = {
  gym: "Iron Club",
  plan: "3-Month plan",
  validUntil: "15 Nov 2026",
  daysLeft: 23,
  totalDays: 90,
};

// Demo refresh: the code changes every 60 seconds. Replace with the signed token from the backend later.
const REFRESH_SECONDS = 60;

const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const corner = "absolute size-5.5 border-orange";

const MemberPass = () => {
  const { lightMode } = useTheme();
  const [pass, setPass] = useState(null);
const [passError, setPassError] = useState("");

useEffect(() => {
  let cancelled = false;
  apiFetch("/api/member/pass")
    .then((data) => !cancelled && setPass(data))
    .catch((err) => !cancelled && setPassError(err.message));
  return () => {
    cancelled = true;
  };
}, []);

  // One tick per second. The countdown and the code version are both worked out from it.
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const secondsLeft = REFRESH_SECONDS - (elapsed % REFRESH_SECONDS);
if (passError || !pass) {
  return (
    <section className="mx-auto flex w-full max-w-md justify-center px-4 pb-16 pt-14 text-center">
      <p className={passError ? "text-red-500" : "text-(--gym-subtext)"}>
        {passError || "Loading your pass..."}
      </p>
    </section>
  );
}

const { name, qrPayload } = pass;
  const active = PASS.daysLeft > 0;
  const progress = Math.min(100, Math.round((PASS.daysLeft / PASS.totalDays) * 100));

  return (
    <section className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 pt-10 text-center sm:pt-14">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-(--gym-label)">
        Member access
      </p>
      <h1 className="mt-2 font-display text-5xl uppercase leading-none text-(--gym-text) sm:text-6xl">
        QR pass
      </h1>
      <p className="mb-7 mt-3 max-w-sm text-[15px] leading-relaxed text-(--gym-subtext)">
        Show this code at the gym entrance.
      </p>

      <article className="w-full rounded-3xl border border-(--gym-line) bg-(--gym-card) p-5 text-left shadow-[0_20px_60px_rgba(255,90,31,0.10)] sm:p-6">
        {/* Brand + status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-display text-xl uppercase tracking-wider text-(--gym-text)">
            <img
              src={lightMode ? "/gymx-crossbells-light-inverted.svg" : "/gymx-crossbells-detailed.svg"}
              alt=""
              className="size-7 rounded-md"
            />
            GYMX
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-green-500/15 text-green-500" : "bg-red-500/15 text-red-500"
              }`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {active ? "Active" : "Expired"}
          </span>
        </div>

        {/* QR code with a scan frame */}
        <div className="relative mx-auto my-5 w-fit p-3.5">
          <span className={`${corner} left-0 top-0 rounded-tl-[10px] border-l-[3px] border-t-[3px]`} />
          <span className={`${corner} right-0 top-0 rounded-tr-[10px] border-r-[3px] border-t-[3px]`} />
          <span className={`${corner} bottom-0 left-0 rounded-bl-[10px] border-b-[3px] border-l-[3px]`} />
          <span className={`${corner} bottom-0 right-0 rounded-br-[10px] border-b-[3px] border-r-[3px]`} />

          <div className="w-52 [&>div]:w-full [&>div]:rounded-2xl [&>div]:bg-[#f4efea] [&>div]:p-3.5">
          <QrPreview value={qrPayload} />
          </div>
        </div>

        {/* Refresh timer */}
        <div className="mb-5 flex items-center gap-3 text-[13px] text-(--gym-subtext)">
          <span className="tabular-nums">New code in {formatTime(secondsLeft)}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--gym-surface)">
            <div
              className="h-full bg-linear-to-r from-[#FF5A1F] to-[#FF8FA3] transition-all duration-1000 ease-linear"
              style={{ width: `${(secondsLeft / REFRESH_SECONDS) * 100}%` }}
            />
          </div>
        </div>

        {/* Ticket divider */}
        <div className="-mx-1 mb-5 border-t-[1.5px] border-dashed border-(--gym-line)" />

        {/* Member details */}
        <h2 className="font-display text-3xl uppercase leading-none tracking-wide text-(--gym-text)">
          {name}
        </h2>
        <p className="mb-4 mt-1.5 text-sm text-(--gym-subtext)">
          {PASS.gym} · {PASS.plan}
        </p>

        <div className="flex justify-between gap-3">
          <div>
            <p className="text-xs text-(--gym-subtext)">Valid until</p>
            <p className="text-base font-medium text-(--gym-text)">{PASS.validUntil}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-(--gym-subtext)">Time left</p>
            <p className={`text-base font-medium ${active ? "text-green-500" : "text-red-500"}`}>
              {PASS.daysLeft} days
            </p>
          </div>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-(--gym-surface)">
          <div className="h-full rounded-full bg-green-500" style={{ width: `${progress}%` }} />
        </div>
      </article>

      {/* Tip */}
      <p className="mt-5 flex max-w-sm items-start gap-2.5 text-left text-[13px] leading-relaxed text-(--gym-subtext)">
        <FiSun aria-hidden="true" className="mt-0.5 shrink-0 text-base text-(--gym-label)" />
        Raise your screen brightness for the fastest scan. Each code works once and
        refreshes automatically.
      </p>
    </section>
  );
};

export default MemberPass;