import { useEffect, useState } from "react";
import { FiMaximize2, FiSun, FiX } from "react-icons/fi";

const corner = "absolute size-5.5 border-orange";

const MemberPass = () => {
  const api = import.meta.env.VITE_API;

  const [pass, setPass] = useState(null);
  const [passError, setPassError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);

  // load the name and the QR image when the page opens
  useEffect(() => {
    const loadPass = async () => {
      try {
        const token = localStorage.getItem("gymx_token");

        const passResponse = await fetch(`${api}/api/member/pass`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const passResult = await passResponse.json();

        if (!passResponse.ok) {
          throw new Error(passResult.message || "Failed to load your pass");
        }

        const qrResponse = await fetch(`${api}/api/member/qrcode`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const qrResult = await qrResponse.json();

        if (!qrResponse.ok) {
          throw new Error(qrResult.message || "Failed to load your QR code");
        }

        setPass({ ...passResult.data, qrImage: qrResult.data });
      } catch (err) {
        setPassError(err.message);
      }
    };

    loadPass();
  }, [api]);

  // full screen: Escape closes it, and the page behind can't scroll
  useEffect(() => {
    if (!fullscreen) return;

    const onKey = (e) => e.key === "Escape" && setFullscreen(false);
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [fullscreen]);

  if (passError || !pass) {
    return (
      <section className="mx-auto flex w-full max-w-md justify-center px-4 pb-16 pt-14 text-center">
        <p className={passError ? "text-red-500" : "text-(--gym-subtext)"}>
          {passError || "Loading your pass..."}
        </p>
      </section>
    );
  }

  const { name, qrImage } = pass;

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
        {/* QR code with a scan frame */}
        <div className="relative mx-auto my-2 w-fit p-3.5">
          <span
            className={`${corner} left-0 top-0 rounded-tl-[10px] border-l-[3px] border-t-[3px]`}
          />
          <span
            className={`${corner} right-0 top-0 rounded-tr-[10px] border-r-[3px] border-t-[3px]`}
          />
          <span
            className={`${corner} bottom-0 left-0 rounded-bl-[10px] border-b-[3px] border-l-[3px]`}
          />
          <span
            className={`${corner} bottom-0 right-0 rounded-br-[10px] border-b-[3px] border-r-[3px]`}
          />

          <img
            src={qrImage}
            alt="Your QR code"
            className="w-52 rounded-2xl bg-white"
          />
        </div>

        {/* Member name */}
        <h2 className="mt-4 text-center font-display text-3xl uppercase leading-none tracking-wide text-(--gym-text)">
          {name}
        </h2>

        <button
          type="button"
          onClick={() => setFullscreen(true)}
          className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-(--gym-line) py-3 font-[Barlow] text-sm font-bold uppercase tracking-wider text-(--gym-text) transition-all hover:border-[#FF5A1F] hover:text-[#FF5A1F] active:scale-[0.98]"
        >
          <FiMaximize2 aria-hidden="true" />
          Full screen
        </button>
      </article>

      <p className="mt-5 flex max-w-sm items-start gap-2.5 text-left text-[13px] leading-relaxed text-(--gym-subtext)">
        <FiSun
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-base text-(--gym-label)"
        />
        Raise your screen brightness for the fastest scan.
      </p>

      {/* Full screen view */}
      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen QR code"
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-100 flex flex-col items-center justify-center gap-6 bg-white p-6"
        >
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Close full screen"
            className="absolute right-4 top-4 grid size-11 cursor-pointer place-items-center rounded-full bg-[#111]/10 text-2xl text-[#111] transition-colors hover:bg-[#111]/20"
          >
            <FiX aria-hidden="true" />
          </button>

          <img
            src={qrImage}
            alt="Your QR code"
            style={{ width: "min(90vw, 65vh)" }}
          />

          <h2 className="text-center font-display text-4xl uppercase leading-none tracking-wide text-[#111]">
            {name}
          </h2>
          <p className="text-sm text-[#555]">Tap anywhere to close</p>
        </div>
      )}
    </section>
  );
};

export default MemberPass;
