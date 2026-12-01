import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";

// TEMPORARY: the real pass should be a short-lived signed token from the backend.
// Until then this draws a sample QR-style pattern. It is NOT scannable.
const SIZE = 21;
const CORNERS = [
    [0, 0],
    [0, SIZE - 7],
    [SIZE - 7, 0],
];

const seededRandom = (text) => {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
        return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
};

// true/false for the three square "finder" corners, null for every other cell.
const finderCell = (r, c) => {
    for (const [r0, c0] of CORNERS) {
        const dr = r - r0;
        const dc = c - c0;
        if (dr >= -1 && dr <= 7 && dc >= -1 && dc <= 7) {
            if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return false;
            return dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
        }
    }
    return null;
};

function QrPattern({ value }) {
    const random = seededRandom(value);
    const cells = Array.from(
        { length: SIZE * SIZE },
        (_, i) => finderCell(Math.floor(i / SIZE), i % SIZE) ?? random() > 0.5,
    );

    return (
        <div
            role="img"
            aria-label="Member QR code"
            className="grid aspect-square w-full rounded-2xl bg-[#f4efea] p-3.5"
            style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
        >
            {cells.map((dark, i) => (
                <div key={i} className={`aspect-square ${dark ? "bg-[#111]" : ""}`} />
            ))}
        </div>
    );
}

// Demo refresh: the code changes every 60 seconds. Replace with the backend token later.
const REFRESH_SECONDS = 60;

const formatTime = (seconds) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const corner = "absolute size-6 border-orange";

export default function QrPassModal({ onClose, memberId = "member" }) {
    const closeRef = useRef(null);
    const [elapsed, setElapsed] = useState(0);

    // One tick per second while the pass is open.
    useEffect(() => {
        const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    // Close with Escape, stop the page behind from scrolling, and focus the close button.
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === "Escape") onClose();
        };
        const previousOverflow = document.body.style.overflow;

        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [onClose]);

    const secondsLeft = REFRESH_SECONDS - (elapsed % REFRESH_SECONDS);
    const codeVersion = Math.floor(elapsed / REFRESH_SECONDS);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Member QR pass"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
            <div className="relative w-full max-w-sm rounded-3xl border border-(--gym-line) bg-(--gym-card) px-6 pb-6 pt-10 shadow-[0_20px_60px_rgba(255,90,31,0.18)]">
                <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    aria-label="Close QR pass"
                    className="absolute right-3 top-3 grid size-10 cursor-pointer place-items-center rounded-full text-xl text-(--gym-subtext) transition-colors hover:text-(--gym-text)"
                >
                    <FiX aria-hidden="true" />
                </button>

                {/* QR code with a scan frame */}
                <div className="relative mx-auto w-fit p-3.5">
                    <span className={`${corner} left-0 top-0 rounded-tl-[10px] border-l-[3px] border-t-[3px]`} />
                    <span className={`${corner} right-0 top-0 rounded-tr-[10px] border-r-[3px] border-t-[3px]`} />
                    <span className={`${corner} bottom-0 left-0 rounded-bl-[10px] border-b-[3px] border-l-[3px]`} />
                    <span className={`${corner} bottom-0 right-0 rounded-br-[10px] border-b-[3px] border-r-[3px]`} />

                    <div className="w-64 sm:w-72">
                        <QrPattern value={`${memberId}-${codeVersion}`} />
                    </div>
                </div>

                <p className="mt-4 text-center text-[13px] tabular-nums text-(--gym-subtext)">
                    New code in {formatTime(secondsLeft)}
                </p>
            </div>
        </div>
    );
}